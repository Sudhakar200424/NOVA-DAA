
import { GoogleGenAI } from '@google/genai';

// Switched from 'edge' to standard Node.js runtime for better compatibility
// export const config = { runtime: 'edge' }; 

export default async function handler(request: Request) {
  // Handle CORS preflight options
  if (request.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      },
    });
  }

  if (request.method !== 'POST') {
    return new Response('Method Not Allowed', { status: 405 });
  }

  try {
    const text = await request.text();
    if (!text) {
       return new Response(JSON.stringify({ error: 'Empty request body' }), {
        status: 400,
        headers: { 
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*'
        }
      });
    }

    const { prompt } = JSON.parse(text);
    
    // Use the specific API key provided by the user
    const apiKey = process.env.API_KEY || 'AIzaSyAYMUKd4EgJ8RXT_huCKN8MTCFWmCdgkNs';

    if (!apiKey) {
      return new Response(JSON.stringify({ error: 'Server API Key Configuration Missing' }), { 
        status: 500,
        headers: { 
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*'
        }
      });
    }

    const ai = new GoogleGenAI({ apiKey });
    
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return new Response(JSON.stringify({ text: response.text }), {
      status: 200,
      headers: { 
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*' 
      }
    });

  } catch (error: any) {
    console.error('API Error:', error);
    return new Response(JSON.stringify({ error: error.message || 'Internal Server Error' }), {
      status: 500,
      headers: { 
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
      }
    });
  }
}
