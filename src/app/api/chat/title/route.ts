import { NextRequest, NextResponse } from "next/server";

const OLLAMA_BASE_URL = (
  process.env.OLLAMA_BASE_URL || "http://localhost:11434"
).replace(/\/$/, "");

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { model, message } = body;

    if (!message) {
      return NextResponse.json(
        { error: "Message is required." },
        { status: 400 },
      );
    }

    if (model && model.startsWith("ollama/")) {
      const modelName = model.replace("ollama/", "");
      const systemPrompt = "You are a helpful assistant that generates a short chat title. Your task is to provide a concise, 4-5 word phrase summarizing the following message. Respond ONLY with the title itself, without quotes, punctuation, or any other introductory text.";
      
      const payload = {
        model: modelName,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: message }
        ],
        stream: false,
      };

      const isThinkingModel =
        modelName === "qwen3.5:397b-cloud" || modelName === "qwen3-vl:235b-cloud";
      if (isThinkingModel) {
        (payload as any).think = true;
      }

      const ollamaRes = await fetch(`${OLLAMA_BASE_URL}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!ollamaRes.ok) {
        return NextResponse.json({ error: "Ollama error" }, { status: ollamaRes.status });
      }

      const data = await ollamaRes.json();
      return NextResponse.json({ title: data.message?.content?.trim() || "New Chat" });
    }

    // Mock title
    return NextResponse.json({ title: "Mock Chat Title" });
  } catch (error) {
    console.error("Chat title API error:", error);
    return NextResponse.json(
      { error: "Internal server error." },
      { status: 500 },
    );
  }
}
