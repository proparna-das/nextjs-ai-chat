export const runtime = "nodejs";

import { NextResponse } from "next/server";

const OLLAMA_BASE_URL = (
  process.env.OLLAMA_BASE_URL || "http://localhost:11434"
).replace(/\/$/, "");

export async function GET() {
  console.log("Ollama status endpoint hit");

  try {
    const res = await fetch(`${OLLAMA_BASE_URL}/api/tags`);

    console.log("status:", res.status);

    if (res.ok) {
      return NextResponse.json({ status: "online" });
    }

    return NextResponse.json({ status: "offline" });
  } catch (err) {
    console.error("Ollama check failed:", err);
    return NextResponse.json({ status: "offline" });
  }
}
