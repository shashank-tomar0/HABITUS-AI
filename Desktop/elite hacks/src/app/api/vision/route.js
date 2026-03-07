import { Groq } from 'groq-sdk';
import { NextResponse } from 'next/server';

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

export async function POST(req) {
  try {
    const { image } = await req.json();

    if (!process.env.GROQ_API_KEY) {
      return NextResponse.json({ error: 'Missing Groq API Key in environment' }, { status: 500 });
    }

    if (!image) {
      return NextResponse.json({ error: 'No image provided' }, { status: 400 });
    }

    // Using Llama 3.2 Vision Preview model via Groq!
    const chatCompletion = await groq.chat.completions.create({
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: `You are Krishi AI, an expert plant pathologist and agronomist for Indian farmers. 
              Analyze this image of a plant/leaf. 
              Provide a structured response:
              **Disease/Pest Detected:** Name of the issue (or state if healthy).
              **Severity:** Low / Medium / High.
              **Recommended Treatment:** Specific actionable steps, including chemical/organic spray recommendations (e.g. Mancozeb, Neem Oil) with dosages for acre/hectares.
              Keep it concise and practical.`
            },
            {
              type: "image_url",
              image_url: {
                url: `data:image/jpeg;base64,${image}`,
              },
            },
          ],
        },
      ],
      model: "llama-3.2-11b-vision-preview",
      temperature: 0.2,
      max_tokens: 500,
    });

    return NextResponse.json({
      content: chatCompletion.choices[0]?.message?.content || 'I could not analyze this image.'
    });

  } catch (error) {
    console.error('Groq Vision API Error:', error);
    return NextResponse.json({ error: 'Failed to process image through Groq API.' }, { status: 500 });
  }
}
