import { GoogleGenAI } from "@google/genai";
import { HealthRecord } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const analyzeHealthData = async (records: HealthRecord[]): Promise<string> => {
  if (records.length === 0) {
    return "No data available to analyze. Please add some health records first.";
  }

  // Sort by date descending and take the last 20 records to avoid token limits and keep relevance
  const recentRecords = [...records]
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, 20);

  const dataString = JSON.stringify(recentRecords, null, 2);

  const prompt = `
    You are a helpful medical assistant AI. Analyze the following health data (Blood Pressure, Pulse, Blood Sugar) for the user.
    
    Data:
    ${dataString}

    Please provide:
    1. A summary of the trends (e.g., is BP stable, rising, or falling?).
    2. Observations on correlations (e.g., higher BP in the evenings).
    3. Any specific outliers that might be worth noting to a doctor.
    
    Keep the tone professional, encouraging, and clear. 
    DISCLAIMER: Always end with a reminder that you are an AI and this is not medical advice.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text || "Could not generate analysis.";
  } catch (error) {
    console.error("Error calling Gemini:", error);
    return "An error occurred while analyzing your data. Please try again later.";
  }
};
