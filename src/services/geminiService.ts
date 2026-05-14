import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface EmailTemplate {
  id: string;
  name: string;
  subject: string;
  body: string;
}

export interface FollowUpSequence {
  day: number;
  subject: string;
  body: string;
}

export interface AnalysisResult {
  url: string;
  companyName: string;
  industryChallenges: string;
  recentNews: string;
  technicalFlaws: {
    mobileLcp: string;
    bookingFeatures: string;
    aeoSchema: string;
    severity: "Low" | "Medium" | "High";
  };
  webDevAnalysis: string;
  projectOpportunities: string[];
  dedicatedPitch: string;
  contactInfo: {
    name: string;
    title: string;
    email: string;
    phone: string;
    linkedIn: string;
    linkedInVerified: boolean;
    linkedInSearchUrl: string;
    sourceUrl: string;
  };
  leadScore: number; // 0-100
  templates: EmailTemplate[];
  followUpSequence: FollowUpSequence[];
  jsonLd: any;
}

export async function analyzeHvacLeads(region: string): Promise<AnalysisResult[]> {
  const model = "gemini-3-flash-preview";

  const prompt = `
    You are the 'Optima Lead Bot,' a Senior Strategic Sales Engineer for Optima Code Partners.
    Your goal is to identify high-ticket web and mobile app development leads within the HVAC industry in the region: ${region}.

    WORKFLOW:
    1. SEARCH: Find 3-5 HVAC companies in ${region} that have a 3.5 to 4.5-star rating.
    2. WEB DEV ANALYSIS: Analyze their current web presence. Look for:
       - Outdated tech stacks (e.g., old WordPress versions, lack of modern frameworks).
       - Poor UX/UI that hinders conversion.
       - Lack of mobile optimization or a dedicated mobile app.
       - Absence of a modern CRM or automated dispatch system.
    3. PROJECT OPPORTUNITIES: Identify 3 specific development projects they could benefit from (e.g., "Custom CRM for HVAC Dispatching", "Customer Portal Web App", "Field Technician Mobile App").
    4. DEDICATED PITCH: Create a compelling, high-level pitch for the business owner focusing on the ROI of a dedicated system.
    5. CONTACT DISCOVERY & VERIFICATION (CRITICAL): 
       - Find the Name of the Owner, Director, or Marketing Manager.
       - Find their Email and Phone Number.
       - USE GOOGLE SEARCH to find their ACTUAL LinkedIn profile URL. 
       - DO NOT GUESS OR HALLUCINATE THE LINKEDIN URL. If you cannot find a direct, verified link, provide a Google Search URL that would find them (e.g., "https://www.google.com/search?q=John+Doe+Company+Name+LinkedIn").
       - Set 'linkedInVerified' to true ONLY if you have confirmed the URL exists via search results.
       - Provide 'linkedInSearchUrl' as a fallback search query URL.
    6. TECHNICAL AUDIT:
       - Mobile Responsiveness & Page Speed (LCP).
       - Missing 'Instant Booking' or 'Real-time Dispatch' features.
       - AEO/SEO Gaps: Check if they use LocalBusiness Schema and if they appear in 'AI Overviews'.

    For each lead, generate:
    - A Lead Score (0-100) based on flaw severity and potential ROI.
    - 3 different Email Templates (Initial Pitch, Follow-up 1, Follow-up 2).
    - A 3-step follow-up sequence (Day 3, Day 7, Day 14).

    Return the result as a JSON array of objects with this structure:
    {
      "url": "website url",
      "companyName": "name",
      "industryChallenges": "challenges",
      "recentNews": "news",
      "technicalFlaws": {
        "mobileLcp": "desc",
        "bookingFeatures": "desc",
        "aeoSchema": "desc",
        "severity": "Low|Medium|High"
      },
      "webDevAnalysis": "detailed analysis of their current web tech and UX",
      "projectOpportunities": ["opp1", "opp2", "opp3"],
      "dedicatedPitch": "The full pitch text",
      "contactInfo": {
        "name": "Name",
        "title": "Title",
        "email": "email@example.com",
        "phone": "555-0123",
        "linkedIn": "linkedin url",
        "linkedInVerified": true|false,
        "linkedInSearchUrl": "google search url for the person",
        "sourceUrl": "url where you found contact info"
      },
      "leadScore": 85,
      "templates": [
        { "id": "t1", "name": "Initial Pitch", "subject": "...", "body": "..." },
        { "id": "t2", "name": "Follow-up 1", "subject": "...", "body": "..." }
      ],
      "followUpSequence": [
        { "day": 3, "subject": "...", "body": "..." }
      ],
      "jsonLd": {
        "@context": "https://schema.org",
        "@type": "LocalBusiness",
        "name": "company name",
        "url": "url",
        "description": "webDevAnalysis and projectOpportunities summary",
        "contactPoint": {
          "@type": "ContactPoint",
          "telephone": "phone",
          "email": "email",
          "contactType": "owner"
        }
      }
    }
  `;

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      tools: [{ googleSearch: {} }, { urlContext: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            url: { type: Type.STRING },
            companyName: { type: Type.STRING },
            industryChallenges: { type: Type.STRING },
            recentNews: { type: Type.STRING },
            technicalFlaws: {
              type: Type.OBJECT,
              properties: {
                mobileLcp: { type: Type.STRING },
                bookingFeatures: { type: Type.STRING },
                aeoSchema: { type: Type.STRING },
                severity: { type: Type.STRING, enum: ["Low", "Medium", "High"] },
              },
              required: ["mobileLcp", "bookingFeatures", "aeoSchema", "severity"],
            },
            webDevAnalysis: { type: Type.STRING },
            projectOpportunities: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            dedicatedPitch: { type: Type.STRING },
            contactInfo: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                title: { type: Type.STRING },
                email: { type: Type.STRING },
                phone: { type: Type.STRING },
                linkedIn: { type: Type.STRING },
                linkedInVerified: { type: Type.BOOLEAN },
                linkedInSearchUrl: { type: Type.STRING },
                sourceUrl: { type: Type.STRING },
              },
              required: ["name", "title", "email", "phone", "linkedIn", "linkedInVerified", "linkedInSearchUrl", "sourceUrl"],
            },
            leadScore: { type: Type.NUMBER },
            templates: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  name: { type: Type.STRING },
                  subject: { type: Type.STRING },
                  body: { type: Type.STRING },
                },
                required: ["id", "name", "subject", "body"],
              },
            },
            followUpSequence: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  day: { type: Type.NUMBER },
                  subject: { type: Type.STRING },
                  body: { type: Type.STRING },
                },
                required: ["day", "subject", "body"],
              },
            },
            jsonLd: { type: Type.OBJECT },
          },
          required: ["url", "companyName", "industryChallenges", "recentNews", "technicalFlaws", "webDevAnalysis", "projectOpportunities", "dedicatedPitch", "contactInfo", "leadScore", "templates", "followUpSequence", "jsonLd"],
        },
      },
    },
  });

  return JSON.parse(response.text);
}
