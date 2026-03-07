import { Groq } from 'groq-sdk';
import { NextResponse } from 'next/server';

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

export async function POST(req) {
  try {
    const { text, targetLanguage } = await req.json();

    if (!text || !targetLanguage) {
      return NextResponse.json({ error: 'Text and target language are required' }, { status: 400 });
    }

    if (!process.env.GROQ_API_KEY) {
      return NextResponse.json({ error: 'Missing Groq API Key' }, { status: 500 });
    }

    const messages = [
      {
        role: 'system',
        content: `You are a highly accurate agricultural translator. 
        Translate the following text exactly to ${targetLanguage}. 
        Return ONLY the translated text, no preambles, no quotes, no explanations.
        Ensure agricultural terminology is correct in the target language.`
      },
      {
        role: 'user',
        content: text
      }
    ];

    const chatCompletion = await groq.chat.completions.create({
      messages: messages,
      model: 'llama3-8b-8192', // Fast model for simple translation
      temperature: 0.1, // Low temp for accurate translation
      max_tokens: 1000,
    });

    return NextResponse.json({
      translatedText: chatCompletion.choices[0]?.message?.content?.trim() || ''
    });

  } catch (error) {
    console.error('Groq Translation API Error:', error);
    return NextResponse.json({ error: 'Translation failed' }, { status: 500 });
  }
}
