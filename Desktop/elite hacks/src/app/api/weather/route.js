import { NextResponse } from 'next/server';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const location = searchParams.get('location') || 'Delhi';

    // Using a public proxy for Hackathon purposes so we don't need a real API key.
    // In production, this would use the real OpenWeatherMap API with process.env.WEATHER_API_KEY
    const url = `https://wttr.in/${encodeURIComponent(location)}?format=j1`;

    // Fail fast in 2.5 seconds so we don't hang the page if proxy is down
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2500);

    const response = await fetch(url, { signal: controller.signal });
    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error('Weather API request failed');
    }

    const data = await response.json();

    // Extract what we need from wttr.in's dense JSON
    const temp = data.current_condition[0].temp_C;
    const humidity = data.current_condition[0].humidity;
    const desc = data.current_condition[0].weatherDesc[0].value;
    const wind = data.current_condition[0].windspeedKmph;

    return NextResponse.json({
      temp,
      humidity,
      desc,
      wind,
      location
    });

  } catch (error) {
    if (error.name === 'AbortError' || error.message.includes('abort') || error.message.includes('timeout')) {
      console.warn(`[Weather Proxy] ${location} request timed out. Falling back silently to mock data.`);
    } else {
      console.error('[Weather Proxy] API Error:', error.message);
    }
    // Silent fallback to mock data on error so the presentation doesn't break
    return NextResponse.json({
      temp: "28",
      humidity: "65",
      desc: "Sunny",
      wind: "12",
      location: "Mock Location"
    });
  }
}
