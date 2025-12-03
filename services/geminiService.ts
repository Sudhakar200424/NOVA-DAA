
/*
  NOVA – AI Resume Builder
  --------------------------------
  Service for Google Gemini API interactions.
  Updated to prioritize Client-Side generation with the user's key to fix connection errors.
*/

import { GoogleGenAI } from "@google/genai";

export interface GeminiResponse {
  text: string;
  error?: string;
}

// THE API KEY PROVIDED BY USER
const DIRECT_API_KEY = 'AIzaSyAYMUKd4EgJ8RXT_huCKN8MTCFWmCdgkNs';

const generateContentClientSide = async (prompt: string): Promise<GeminiResponse> => {
  try {
    // Safety check: Ensure the SDK is available
    if (!GoogleGenAI) {
       throw new Error("GoogleGenAI SDK not loaded.");
    }

    // Initialize with the specific key provided
    const ai = new GoogleGenAI({ apiKey: DIRECT_API_KEY });
    
    // Call the model directly
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    
    if (!response || !response.text) {
      throw new Error("AI returned empty response");
    }

    return { text: response.text };
  } catch (error: any) {
    console.error('Gemini Generation Error:', error);
    let msg = error.message || 'Generation failed.';
    if (msg.includes('403')) msg = 'API Key invalid or restricted.';
    if (msg.includes('429')) msg = 'API Quota exceeded.';
    if (msg.includes('500')) msg = 'Google AI Service is temporarily down.';
    
    return { text: '', error: msg };
  }
};

export const generateContent = async (prompt: string): Promise<GeminiResponse> => {
  // DIRECT FIX: Bypass the backend route /api/generate which is causing 500 errors.
  // We use the client-side key directly to ensure it works for you immediately.
  return generateContentClientSide(prompt);
};

// Prompts optimized for ATS and professional tone
export const PROMPTS = {
  summary: (role: string, skills: string, experienceLevel: string) => `
    Act as a professional resume writer. Write a high-impact, professional resume summary (max 3 sentences) for a ${experienceLevel} ${role}.
    Key skills to highlight: ${skills}. 
    Tone: Professional, results-oriented, ATS-friendly. 
    Focus on value provided. Do NOT use markdown bold/headers. Just plain text.
  `,
  
  experience: (role: string, company: string, tasks: string) => `
    Act as a professional resume writer. Rewrite these raw notes into 3-4 professional, bullet-pointed achievements for a ${role} at ${company}.
    Raw Notes: "${tasks}"
    Rules:
    - Use strong action verbs (Led, Developed, Optimized).
    - Quantify results where possible (e.g. increased by 20%).
    - Format as a plain list with "• " prefix for each bullet. 
    - No introduction or markdown code blocks.
  `,

  project: (title: string, technologies: string, description: string) => `
    Act as a professional resume writer. Rewrite this project description to be technically impressive for a resume.
    Project: ${title}
    Tech Stack: ${technologies}
    Raw Description: "${description}"
    Rules:
    - Write 2-3 concise sentences.
    - Highlight the problem solved and technical implementation.
    - No markdown formatting.
  `,

  parseResume: (text: string) => `
    You are a Resume Parser AI. Extract data from the raw text below and return ONLY a valid JSON object matching this specific structure. 
    Do not add markdown formatting or explanations. If a field is not found, leave it empty string or empty array.

    Structure:
    {
      "personalInfo": {
        "fullName": "Name",
        "email": "Email",
        "phone": "Phone",
        "linkedin": "LinkedIn URL",
        "portfolio": "Portfolio URL",
        "role": "Current Job Title",
        "location": "City, Country"
      },
      "summary": "Profile summary text",
      "skills": {
        "technical": ["Skill 1", "Skill 2"],
        "web": [],
        "tools": [],
        "soft": []
      },
      "experience": [
        {
          "company": "Company Name",
          "role": "Job Title",
          "startDate": "MM/YYYY",
          "endDate": "MM/YYYY or Present",
          "description": "Job description text",
          "current": boolean
        }
      ],
      "education": [
        {
          "institution": "University Name",
          "degree": "Degree Name",
          "year": "Graduation Year",
          "score": "GPA or Grade"
        }
      ],
      "projects": [
        {
          "title": "Project Name",
          "description": "Project description",
          "technologies": "Tech stack used",
          "link": "Project URL"
        }
      ],
      "certificates": [
        {
          "title": "Certificate Name",
          "issuer": "Issuing Org",
          "date": "Date Earned",
          "link": "Certificate URL"
        }
      ],
      "languages": ["Language 1", "Language 2"]
    }

    Raw Text:
    ${text.slice(0, 15000)}
  `
};
