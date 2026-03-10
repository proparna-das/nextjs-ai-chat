import { NextRequest, NextResponse } from "next/server";

const OLLAMA_BASE_URL = (
  process.env.OLLAMA_BASE_URL || "http://localhost:11434"
).replace(/\/$/, "");

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { model, messages } = body;

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        { error: "Messages array is required and must not be empty." },
        { status: 400 },
      );
    }

    if (model && model.startsWith("ollama/")) {
      return handleOllama(model, messages);
    }

    return handleMockStream();
  } catch (error) {
    console.error("Chat API error:", error);
    return NextResponse.json(
      { error: "Internal server error." },
      { status: 500 },
    );
  }
}

async function handleOllama(
  fullModel: string,
  messages: { role: string; content: string }[],
) {
  const modelName = fullModel.replace("ollama/", "");

  let ollamaRes: Response;
  try {
    const isThinkingModel =
      modelName === "qwen3.5:397b-cloud" || modelName === "qwen3-vl:235b-cloud";

    const payload: any = {
      model: modelName,
      messages,
      stream: true,
    };

    if (isThinkingModel) {
      payload.think = true;
    }

    ollamaRes = await fetch(`${OLLAMA_BASE_URL}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  } catch (err) {
    console.error("Failed to connect to Ollama:", err);
    return NextResponse.json(
      {
        error:
          "Could not connect to Ollama. Make sure Ollama is running (ollama serve) on " +
          OLLAMA_BASE_URL,
      },
      { status: 502 },
    );
  }

  if (!ollamaRes.ok) {
    const errorText = await ollamaRes.text();
    console.error("Ollama API error:", ollamaRes.status, errorText);
    return NextResponse.json(
      { error: `Ollama error (${ollamaRes.status}): ${errorText}` },
      { status: ollamaRes.status },
    );
  }

  if (!ollamaRes.body) {
    return NextResponse.json(
      { error: "No response stream from Ollama." },
      { status: 500 },
    );
  }

  const ollamaReader = ollamaRes.body.getReader();
  const decoder = new TextDecoder();
  const encoder = new TextEncoder();

  let buffer = "";

  const stream = new ReadableStream({
    async pull(controller) {
      try {
        const { value, done } = await ollamaReader.read();

        if (done) {
          if (buffer.trim()) {
            try {
              const parsed = JSON.parse(buffer);
              if (parsed.message?.thinking) {
                controller.enqueue(
                  encoder.encode(JSON.stringify({ type: "think", text: parsed.message.thinking }) + "\n"),
                );
              }
              if (parsed.message?.content) {
                controller.enqueue(
                  encoder.encode(JSON.stringify({ type: "content", text: parsed.message.content }) + "\n"),
                );
              }
            } catch {}
          }
          controller.close();
          return;
        }

        buffer += decoder.decode(value, { stream: true });

        let newlineIndex;
        while ((newlineIndex = buffer.indexOf("\n")) >= 0) {
          const line = buffer.slice(0, newlineIndex).trim();
          buffer = buffer.slice(newlineIndex + 1);

          if (!line) continue;

          try {
            const parsed = JSON.parse(line);
            if (parsed.message?.thinking) {
              controller.enqueue(
                encoder.encode(JSON.stringify({ type: "think", text: parsed.message.thinking }) + "\n")
              );
            }
            if (parsed.message?.content) {
              controller.enqueue(
                encoder.encode(JSON.stringify({ type: "content", text: parsed.message.content }) + "\n")
              );
            }
            if (parsed.done) {
              controller.close();
              return;
            }
          } catch {}
        }
      } catch (err) {
        console.error("Ollama stream read error:", err);
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}

async function handleMockStream() {
  const mockReply =
    "This is a mock AI response from the Braincore API. In a future update, this will be powered by real AI models like Ollama or OpenRouter. Streaming allows tokens to appear progressively, creating a fluid and responsive user experience.";

  const words = mockReply.split(" ");

  const stream = new ReadableStream({
    async start(controller) {
      const encoder = new TextEncoder();

      for (let i = 0; i < words.length; i++) {
        const chunkText = (i === 0 ? "" : " ") + words[i];
        const payload = JSON.stringify({ type: "content", text: chunkText }) + "\n";
        controller.enqueue(encoder.encode(payload));
        await new Promise((resolve) =>
          setTimeout(resolve, 30 + Math.random() * 50),
        );
      }

      controller.close();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
