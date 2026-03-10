import { NextResponse } from "next/server";

export const runtime = "nodejs";

const OLLAMA_BASE_URL = (
  process.env.OLLAMA_BASE_URL || "http://localhost:11434"
).replace(/\/$/, "");

export async function GET() {
  try {
    const res = await fetch(`${OLLAMA_BASE_URL}/api/tags`);
    
    if (res.ok) {
      const data = await res.json();
      return NextResponse.json(data);
    }
    
    return NextResponse.json({ error: "Failed to fetch tags" }, { status: 500 });
  } catch (err) {
    console.error("Ollama tags fetch failed:", err);
    return NextResponse.json({ error: "Ollama offline" }, { status: 503 });
  }
}
