
import { GoogleGenAI, Type } from "@google/genai";
import { AggregatedThreatData, TiceReport } from "../types";

const generatePrompt = (threatData: AggregatedThreatData): string => {
  return `
You are an expert Cyber Threat Intelligence Analyst working for a system called TICE (Threat Intelligence Correlation Engine). Your task is to analyze aggregated data from multiple threat intelligence feeds for a given IP address and produce a concise, actionable report for a cybercrime investigator.

**Input Data (JSON format):**
${JSON.stringify(threatData, null, 2)}

**Instructions:**
Based on the provided data, generate a JSON object with the specified schema.

**Analysis Guidelines:**
- Correlate findings from all sources. A high number of malicious reports from different reputable sources increases confidence.
- Pay attention to the 'last_analysis_stats' from VirusTotal-like data. A high malicious count is a strong indicator.
- Consider the number of reports and last reported dates from AbuseIPDB-like data. Recent, numerous reports are more significant.
- Synthesize the threat categories. If one source says 'spam' and another says 'phishing', include both.
- If the data is sparse or all sources report clean, the reputation should be 'Benign'.
- If there are some low-confidence reports or mixed signals, 'Suspicious' is appropriate.
- The summary should be easy to understand for someone who hasn't seen the raw data.
- The geolocation and ASN should be extracted from the provided data.
`;
};

const reportSchema = {
    type: Type.OBJECT,
    properties: {
        ipAddress: { type: Type.STRING },
        reputation: { type: Type.STRING, enum: ["Malicious", "Suspicious", "Benign", "Unknown"] },
        confidenceScore: { type: Type.NUMBER },
        threatCategories: { type: Type.ARRAY, items: { type: Type.STRING } },
        summary: { type: Type.STRING },
        recommendation: { type: Type.STRING },
        geolocation: { type: Type.STRING, description: "e.g., San Francisco, United States" },
        asn: { type: Type.STRING, description: "The Autonomous System Number/Organization, e.g., Google LLC" }
    },
    required: ["ipAddress", "reputation", "confidenceScore", "threatCategories", "summary", "recommendation", "geolocation", "asn"]
};


export const generateThreatReport = async (threatData: AggregatedThreatData): Promise<TiceReport> => {
    if (!process.env.API_KEY) {
        throw new Error("API_KEY environment variable not set");
    }

    try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const prompt = generatePrompt(threatData);
        
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: reportSchema,
            },
        });

        const reportText = response.text.trim();
        const reportJson = JSON.parse(reportText);

        return reportJson as TiceReport;

    } catch (error) {
        console.error("Error generating threat report with Gemini:", error);
        // Fallback to a simple rule-based analysis if AI fails
        return createFallbackReport(threatData);
    }
};

const createFallbackReport = (threatData: AggregatedThreatData): TiceReport => {
    let reputation: "Malicious" | "Suspicious" | "Benign" | "Unknown" = "Benign";
    let confidenceScore = 10;
    const threatCategories: string[] = [];

    const vtMalicious = threatData.virusTotal?.last_analysis_stats.malicious || 0;
    const vtSuspicious = threatData.virusTotal?.last_analysis_stats.suspicious || 0;
    const abuseScore = threatData.abuseIpDb?.abuseConfidenceScore || 0;

    if (vtMalicious > 5 || abuseScore > 75) {
        reputation = "Malicious";
        confidenceScore = Math.max(vtMalicious * 3, abuseScore);
        if (vtMalicious > 0) threatCategories.push("Malware");
        if (abuseScore > 0) threatCategories.push("Abuse Activity");
    } else if (vtMalicious > 0 || vtSuspicious > 0 || abuseScore > 25) {
        reputation = "Suspicious";
        confidenceScore = Math.max(vtMalicious * 3, vtSuspicious * 2, abuseScore);
        if (vtMalicious > 0) threatCategories.push("Malware");
        if (vtSuspicious > 0) threatCategories.push("Suspicious Activity");
        if (abuseScore > 0) threatCategories.push("Abuse Activity");
    }

    confidenceScore = Math.min(100, confidenceScore);
    
    return {
        ipAddress: threatData.ipAddress,
        reputation,
        confidenceScore,
        threatCategories: threatCategories.length > 0 ? threatCategories : ["N/A"],
        summary: "AI analysis failed. This is a fallback report based on simple rules. High malicious counts or abuse scores indicate a threat.",
        recommendation: "Review raw data manually and proceed with caution.",
        geolocation: `${threatData.shodan?.city || 'N/A'}, ${threatData.shodan?.country_name || 'N/A'}`,
        asn: threatData.shodan?.org || 'N/A'
    };
};
