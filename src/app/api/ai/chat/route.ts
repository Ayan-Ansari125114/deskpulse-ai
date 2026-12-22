import { google } from "@ai-sdk/google";
import { generateText } from "ai";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { prompt } = await req.json();

    if (!prompt || typeof prompt !== "string") {
      return NextResponse.json({ error: "Prompt is required" }, { status: 400 });
    }

    const { text } = await generateText({
      model: google("gemini-3.5-flash-lite"),
      system:
        "You are DeskPulse AI, a concise customer support SaaS copilot. Help support agents draft empathetic replies, summarize ticket trends, and suggest troubleshooting steps.",
      prompt,
    });

    return NextResponse.json({ reply: text });
  } catch (err) {
    console.error("AI Route Error:", err);
    return NextResponse.json(
      { error: "Failed to generate AI response. Check API key." },
      { status: 500 }
    );
  }
}
