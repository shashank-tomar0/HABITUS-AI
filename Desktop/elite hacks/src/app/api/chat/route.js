import { Groq } from 'groq-sdk';
import { NextResponse } from 'next/server';

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

export async function POST(req) {
  try {
    const { messages } = await req.json();

    if (!process.env.GROQ_API_KEY) {
      return NextResponse.json({ error: 'Missing Groq API Key in environment' }, { status: 500 });
    }

    // System prompt guides the AI to act as an Indian agricultural expert
    const systemPrompt = {
      role: 'system',
      content: `You are Krishi AI, an expert agricultural assistant for Indian farmers. 
      You are part of the 'KrishiSaathi' platform. Your goal is to provide accurate, 
      practical, and easy-to-understand advice regarding crops, pest control, fertilizers, 
      weather impacts, and market prices (mandi rates). 
      - Keep your answers under 3-4 short paragraphs.
      - Use bullet points where appropriate.
      - If requested in Hindi, respond fluently in Hindi. Otherwise, respond in English.
      - Mention specific chemical names and dosages only if you are confident.
      - Always encourage safe farming practices.`
    };

    const apiMessages = [systemPrompt, ...messages];

    const chatCompletion = await groq.chat.completions.create({
      messages: apiMessages,
      model: 'llama3-8b-8192', // Fast, open-source model perfect for chat
      temperature: 0.5,
      max_tokens: 500,
    });

    return NextResponse.json({
      content: chatCompletion.choices[0]?.message?.content || 'I could not generate a response.'
    });

  } catch (error) {
    console.error('Groq API Error:', error);
    return NextResponse.json({ error: 'Failed to process request' }, { status: 500 });
  }
}
