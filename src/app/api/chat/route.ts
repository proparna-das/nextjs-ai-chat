import { NextRequest, NextResponse } from "next/server";

const OLLAMA_BASE_URL = (
  process.env.OLLAMA_BASE_URL || "http://localhost:11434"
).replace(/\/$/, "");

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { model, messages, webSearch } = body;

    console.log("📨 Request received:", {
      model,
      messageCount: messages?.length,
      webSearch,
    });

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        { error: "Messages array is required and must not be empty." },
        { status: 400 },
      );
    }

    if (model && model.startsWith("ollama/")) {
      return handleOllama(model, messages, webSearch);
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
  webSearch?: boolean,
) {
  const modelName = fullModel.replace("ollama/", "");
  const OLLAMA_API_KEY = process.env.OLLAMA_API_KEY;
  const isCloudModel = modelName.includes("-cloud");

  console.log("🤖 Ollama Handler:", {
    model: modelName,
    isCloudModel,
    webSearch,
    hasApiKey: !!OLLAMA_API_KEY,
  });

  // Web Search Implementation
  if (webSearch && OLLAMA_API_KEY) {
    try {
      const lastUserQuery =
        messages.filter((m) => m.role === "user").pop()?.content || "";

      console.log(
        "🔍 Attempting web search for:",
        lastUserQuery.substring(0, 80),
      );

      const searchRes = await fetch("https://ollama.com/api/web_search", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${OLLAMA_API_KEY}`,
        },
        body: JSON.stringify({
          query: lastUserQuery,
          max_results: 5,
        }),
      });

      console.log("📡 Web search response status:", searchRes.status);

      if (searchRes.ok) {
        const contentType = searchRes.headers.get("content-type") || "";

        if (!contentType.includes("application/json")) {
          const text = await searchRes.text();
          console.error("❌ Non-JSON response:", text.slice(0, 300));
          throw new Error("Web search failed: not JSON");
        }

        const searchData = await searchRes.json();
        const results = searchData.results || [];

        if (results.length > 0) {
          console.log(`✅ Web Search Success: Found ${results.length} results`);

          const contextStr = results
            .map(
              (r: any) =>
                `Title: ${r.title}\nURL: ${r.url}\nContent: ${r.content}`,
            )
            .join("\n\n");

          // Add search results as a system message
          messages.unshift({
            role: "system",
            content: `You have access to the following web search results for the user's query:\n\n${contextStr}\n\nUse this information to provide an accurate and up-to-date answer. If the results contain recent information, prioritize that over your training data.`,
          });
        }
      } else {
        const errText = await searchRes.text();
        console.error(`❌ Web Search Failed ${searchRes.status}:`, errText);
      }
    } catch (err: any) {
      console.error("❌ Web search error:", err.message);
    }
  } else if (webSearch && !OLLAMA_API_KEY) {
    console.warn("⚠️  Web search requested but OLLAMA_API_KEY not set");
  }

  // For cloud models, call Ollama Cloud API
  if (isCloudModel) {
    return handleOllamaCloud(modelName, messages, OLLAMA_API_KEY);
  }

  // For local models, call local Ollama instance
  return handleOllamaLocal(modelName, messages);
}

async function handleOllamaCloud(
  modelName: string,
  messages: { role: string; content: string }[],
  apiKey?: string,
) {
  if (!apiKey) {
    return NextResponse.json(
      { error: "OLLAMA_API_KEY required for cloud models" },
      { status: 401 },
    );
  }

  console.log("☁️  Using Ollama Cloud API for model:", modelName);

  try {
    const payload: any = {
      model: modelName,
      messages,
      stream: true,
    };

    // Add thinking capability for thinking models
    if (modelName.includes("qwen3.5") || modelName.includes("qwen3")) {
      payload.think = true;
    }

    const cloudRes = await fetch("https://api.ollama.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(payload),
    });

    console.log("☁️  Cloud API response status:", cloudRes.status);

    if (!cloudRes.ok) {
      const errorText = await cloudRes.text();
      console.error("❌ Cloud API error:", cloudRes.status, errorText);
      return NextResponse.json(
        { error: `Cloud API error (${cloudRes.status}): ${errorText}` },
        { status: cloudRes.status },
      );
    }

    if (!cloudRes.body) {
      return NextResponse.json(
        { error: "No response stream from Cloud API." },
        { status: 500 },
      );
    }

    const cloudReader = cloudRes.body.getReader();
    const decoder = new TextDecoder();
    const encoder = new TextEncoder();
    let buffer = "";

    const stream = new ReadableStream({
      async pull(controller) {
        try {
          const { value, done } = await cloudReader.read();

          if (done) {
            if (buffer.trim()) {
              try {
                const parsed = JSON.parse(buffer);
                if (parsed.message?.thinking) {
                  controller.enqueue(
                    encoder.encode(
                      JSON.stringify({
                        type: "think",
                        text: parsed.message.thinking,
                      }) + "\n",
                    ),
                  );
                }
                if (parsed.message?.content) {
                  controller.enqueue(
                    encoder.encode(
                      JSON.stringify({
                        type: "content",
                        text: parsed.message.content,
                      }) + "\n",
                    ),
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
                  encoder.encode(
                    JSON.stringify({
                      type: "think",
                      text: parsed.message.thinking,
                    }) + "\n",
                  ),
                );
              }
              if (parsed.message?.content) {
                controller.enqueue(
                  encoder.encode(
                    JSON.stringify({
                      type: "content",
                      text: parsed.message.content,
                    }) + "\n",
                  ),
                );
              }
              if (parsed.done) {
                controller.close();
                return;
              }
            } catch {}
          }
        } catch (err) {
          console.error("❌ Cloud stream read error:", err);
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
  } catch (err) {
    console.error("❌ Failed to connect to Ollama Cloud:", err);
    return NextResponse.json(
      {
        error:
          "Could not connect to Ollama Cloud API. Make sure OLLAMA_API_KEY is set.",
      },
      { status: 502 },
    );
  }
}

async function handleOllamaLocal(
  modelName: string,
  messages: { role: string; content: string }[],
) {
  console.log("🖥️  Using Local Ollama instance for model:", modelName);

  try {
    const payload: any = {
      model: modelName,
      messages,
      stream: true,
    };

    if (modelName.includes("qwen3.5") || modelName.includes("qwen3")) {
      payload.think = true;
    }

    const localRes = await fetch(`${OLLAMA_BASE_URL}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    console.log("🖥️  Local API response status:", localRes.status);

    if (!localRes.ok) {
      const errorText = await localRes.text();
      console.error("❌ Local API error:", localRes.status, errorText);
      return NextResponse.json(
        { error: `Local Ollama error (${localRes.status}): ${errorText}` },
        { status: localRes.status },
      );
    }

    if (!localRes.body) {
      return NextResponse.json(
        { error: "No response stream from local Ollama." },
        { status: 500 },
      );
    }

    const localReader = localRes.body.getReader();
    const decoder = new TextDecoder();
    const encoder = new TextEncoder();
    let buffer = "";

    const stream = new ReadableStream({
      async pull(controller) {
        try {
          const { value, done } = await localReader.read();

          if (done) {
            if (buffer.trim()) {
              try {
                const parsed = JSON.parse(buffer);
                if (parsed.message?.thinking) {
                  controller.enqueue(
                    encoder.encode(
                      JSON.stringify({
                        type: "think",
                        text: parsed.message.thinking,
                      }) + "\n",
                    ),
                  );
                }
                if (parsed.message?.content) {
                  controller.enqueue(
                    encoder.encode(
                      JSON.stringify({
                        type: "content",
                        text: parsed.message.content,
                      }) + "\n",
                    ),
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
                  encoder.encode(
                    JSON.stringify({
                      type: "think",
                      text: parsed.message.thinking,
                    }) + "\n",
                  ),
                );
              }
              if (parsed.message?.content) {
                controller.enqueue(
                  encoder.encode(
                    JSON.stringify({
                      type: "content",
                      text: parsed.message.content,
                    }) + "\n",
                  ),
                );
              }
              if (parsed.done) {
                controller.close();
                return;
              }
            } catch {}
          }
        } catch (err) {
          console.error("❌ Local stream read error:", err);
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
  } catch (err) {
    console.error("❌ Failed to connect to local Ollama:", err);
    return NextResponse.json(
      {
        error:
          "Could not connect to Ollama. Make sure Ollama is running (ollama serve) on " +
          OLLAMA_BASE_URL,
      },
      { status: 502 },
    );
  }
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
        const payload =
          JSON.stringify({ type: "content", text: chunkText }) + "\n";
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
