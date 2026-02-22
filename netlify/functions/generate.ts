import type { Config, Context } from "@netlify/functions";
import { initializeApp } from "firebase/app";
import { getFirestore, doc, getDoc } from "firebase/firestore";
import { GoogleGenAI } from "@google/genai";

const firebaseConfig = {
  apiKey: process.env.VITE_FIREBASE_API_KEY || "AIzaSyBjBTHe4tcHrVyBq9ACHt_XeYTvrkhRPT8",
  projectId: process.env.VITE_FIREBASE_PROJECT_ID || "ntfly-web",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

export default async (req: Request, context: Context) => {
  if (req.method !== "POST") {
    return new Response("Method Not Allowed", { status: 405 });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401 });
    }
    const token = authHeader.split('Bearer ')[1];
    
    // Verify token using Google Identity Toolkit REST API
    const verifyRes = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${firebaseConfig.apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken: token })
    });
    const verifyData = await verifyRes.json();
    if (verifyData.error) {
      return new Response(JSON.stringify({ error: "Invalid token" }), { status: 401 });
    }

    const { prompt } = await req.json();

    // Fetch keys from Firestore
    let geminiKeys: string[] = [];
    let groqKeys: string[] = [];
    try {
      const keysDoc = await getDoc(doc(db, "settings", "api_keys"));
      if (keysDoc.exists()) {
        const data = keysDoc.data();
        geminiKeys = data.geminiKeys || [];
        groqKeys = data.groqKeys || [];
      }
    } catch (e) {
      console.error("Error fetching keys from Firestore", e);
    }

    // Fallback to env vars
    if (geminiKeys.length === 0 && process.env.GEMINI_API_KEY) {
      geminiKeys.push(process.env.GEMINI_API_KEY);
    }

    if (geminiKeys.length === 0 && groqKeys.length === 0) {
      return new Response(JSON.stringify({ error: "No API keys configured" }), { status: 500 });
    }

    let generatedCode = "";
    let success = false;
    let lastError = null;

    const systemInstruction = `You are an expert React developer. Generate a single valid React component named 'GeneratedComponent' based on the user's description. 
Rules:
1. Use Tailwind CSS classes for styling.
2. Do NOT use any import statements.
3. Assume React is available globally.
4. If you need icons, use standard SVG elements. Do not use external icon libraries.
5. Return ONLY the raw JSX code for the component. Do not wrap in markdown blocks like \`\`\`jsx.
6. The component must be declared as \`function GeneratedComponent() { ... }\`.`;

    // Try Gemini keys
    for (const key of geminiKeys) {
      try {
        const ai = new GoogleGenAI({ apiKey: key });
        const response = await ai.models.generateContent({
          model: "gemini-3-flash-preview",
          contents: prompt,
          config: {
            systemInstruction,
            temperature: 0.7,
          }
        });
        
        let text = response.text || "";
        text = text.replace(/^```(jsx|tsx|javascript|js)?\n/i, '').replace(/```$/i, '').trim();
        generatedCode = text;
        success = true;
        break;
      } catch (err) {
        console.error("Gemini API error with key:", err);
        lastError = err;
      }
    }

    // Try Groq keys if Gemini fails
    if (!success) {
      for (const key of groqKeys) {
        try {
          const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
            method: "POST",
            headers: {
              "Authorization": `Bearer ${key}`,
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              model: "llama3-70b-8192",
              messages: [
                { role: "system", content: systemInstruction },
                { role: "user", content: prompt }
              ],
              temperature: 0.7
            })
          });
          const data = await res.json();
          if (data.choices && data.choices.length > 0) {
            let text = data.choices[0].message.content;
            text = text.replace(/^```(jsx|tsx|javascript|js)?\n/i, '').replace(/```$/i, '').trim();
            generatedCode = text;
            success = true;
            break;
          }
        } catch (err) {
          console.error("Groq API error with key:", err);
          lastError = err;
        }
      }
    }

    if (!success) {
      return new Response(JSON.stringify({ error: "Failed to generate code", details: lastError?.toString() }), { status: 500 });
    }

    return new Response(JSON.stringify({ code: generatedCode }), {
      status: 200,
      headers: { "Content-Type": "application/json" }
    });
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 400,
      headers: { "Content-Type": "application/json" }
    });
  }
};

export const config: Config = {
  path: "/api/generate"
};
