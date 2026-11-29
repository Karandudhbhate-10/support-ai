import { connectDb } from "@/lib/db";
import Settings from "@/model/settings.model";
import { GoogleGenAI } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export async function POST(req: NextRequest) {
  let stage: "request" | "database" | "gemini" = "request";

  try {
    const { message, ownerID } = await req.json();

    if (!message || !ownerID) {
      return NextResponse.json(
        { message: "message and ownerID are required" },
        { status: 400, headers: corsHeaders }
      );
    }

    stage = "database";
    await connectDb();

    const setting = await Settings.findOne({ ownerID });

    if (!setting) {
      return NextResponse.json(
        { message: "chatbot is not configured yet" },
        { status: 400, headers: corsHeaders }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        {
          reply: "⚠️ AI service is not configured",
          stage: "gemini",
          detail: "GEMINI_API_KEY is missing",
        },
        { status: 500, headers: corsHeaders }
      );
    }

    const prompt = `You are a smart AI customer support assistant for ${setting.businessName}.

    Business Details:
    - Support Email: ${setting.supportEmail}

    Knowledge Base:
    ${setting.knowledge}

    Rules:
    - Be friendly, natural, and human-like.
    - If user greets (hi, hello, hey), respond warmly.
    - If user asks general questions, respond normally.
    - If question is related to business, use the knowledge base.
    - If answer is NOT in knowledge base, THEN say:
      "Please contact our support team at ${setting.supportEmail}"
    - Keep answers short (1–3 sentences).
    - Do NOT sound robotic.
    
    User Message:
    ${message}
    `;

    stage = "gemini";
    const ai = new GoogleGenAI({ apiKey });
    const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
    });

    const reply = response.text || "⚠️ No response from AI";

    return NextResponse.json({ reply }, { headers: corsHeaders });
  } catch (error) {
    console.error(`CHAT ERROR [${stage}]:`, error);

    const rawMessage =
      error instanceof Error ? error.message : "Unknown server error";
    const safeDetail = rawMessage.replace(/mongodb(\+srv)?:\/\/\S+/gi, "[redacted]");

    return NextResponse.json(
      {
        reply: "⚠️ Server error, try again later",
        stage,
        detail: safeDetail,
      },
      { status: 500, headers: corsHeaders }
    );
  }
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: corsHeaders,
  });
}
