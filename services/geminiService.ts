import { GoogleGenAI, Type } from "@google/genai";
import type { Conflict, DocumentFile, AnalysisResult } from "../types";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const analysisSchema = {
    type: Type.OBJECT,
    properties: {
        conflicts: {
            type: Type.ARRAY,
            description: "A list of all identified conflicts between the documents.",
            items: {
                type: Type.OBJECT,
                properties: {
                    issue: {
                        type: Type.STRING,
                        description: "A concise, one-sentence summary of the contradiction or issue.",
                    },
                    documentsInvolved: {
                        type: Type.ARRAY,
                        description: "The documents containing the conflicting information.",
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                documentName: {
                                    type: Type.STRING,
                                    description: "The name of the document."
                                },
                                conflictingText: {
                                    type: Type.STRING,
                                    description: "The exact quote or text from the document that is part of the conflict."
                                }
                            },
                            required: ["documentName", "conflictingText"]
                        }
                    },
                    explanation: {
                        type: Type.STRING,
                        description: "A detailed explanation of why the identified texts are contradictory or problematic."
                    },
                    suggestion: {
                        type: Type.STRING,
                        description: "A clear, actionable suggestion to resolve the conflict and unify the documents."
                    }
                },
                required: ["issue", "documentsInvolved", "explanation", "suggestion"]
            }
        }
    },
    required: ["conflicts"]
};

export const analyzeDocuments = async (documents: DocumentFile[]): Promise<AnalysisResult> => {
  const model = "gemini-2.5-flash";
  const systemInstruction = "You are an expert legal and policy analyst. Your task is to meticulously compare multiple documents and identify any contradictions, overlaps, or ambiguities. You must present your findings in a structured JSON format according to the provided schema. Focus only on direct contradictions and significant overlaps.";
  
  const prompt = `
    Please analyze the following ${documents.length} documents for contradictions and inconsistencies.

    ${documents.map((doc, index) => `
    --- DOCUMENT ${index + 1}: ${doc.file.name} ---
    ${doc.content}
    `).join('\n\n')}

    Identify all conflicts and provide a detailed explanation and a suggested resolution for each.
  `;

  try {
    const response = await ai.models.generateContent({
        model: model,
        contents: prompt,
        config: {
            systemInstruction: systemInstruction,
            responseMimeType: "application/json",
            responseSchema: analysisSchema,
            temperature: 0.2,
        }
    });

    const jsonString = response.text.trim();
    const result: AnalysisResult = JSON.parse(jsonString);
    return result;
  } catch (error) {
    console.error("Error analyzing documents:", error);
    throw new Error("Failed to analyze documents. The AI model could not process the request.");
  }
};


export const generateReport = async (conflicts: Conflict[]): Promise<string> => {
    if (conflicts.length === 0) {
        return "## Document Analysis Report\n\n**Conclusion:** No conflicts were found across the analyzed documents. They appear to be consistent with each other.";
    }

    const model = "gemini-2.5-flash";
    const systemInstruction = "You are a professional report writer. Your task is to take a list of documented conflicts and format them into a clear, concise, and professional report using Markdown, following the user's specific formatting rules precisely.";
    
    const prompt = `
    Based on the following list of conflicts, please generate a professional and visually appealing summary report in Markdown format.

    The report structure must be as follows:

    1.  **Main Title:** Use a Level 2 Heading (\`##\`) for "Document Conflict Analysis Report".
    2.  **Executive Summary:** Use a Level 3 Heading (\`###\`) for this section. Briefly summarize the number of conflicts found.
    3.  **Detailed Findings:** Use a Level 3 Heading (\`###\`) for this section.
    4.  **Individual Conflicts:** For each conflict in the JSON data:
        *   Use a Level 4 Heading (\`####\`) for the conflict title, like "Conflict #1: [Issue Summary]".
        *   **Explanation:** Use a bolded label "**Explanation:**" followed by the detailed explanation.
        *   **Affected Documents:** Use a bolded label "**Affected Documents:**". Under this, create a bulleted list. For each document:
            *   Start a bullet point with the document name in bold (e.g., \`* **document_name.txt**:\`).
            *   On the next line, place the conflicting text inside a Markdown code block (using triple backticks \`\`\`).
        *   **Suggested Resolution:** Use a bolded label "**Suggested Resolution:**" followed by the actionable suggestion.

    Use whitespace effectively to ensure readability.

    Here is the conflict data in JSON format:
    ${JSON.stringify(conflicts, null, 2)}
    `;

    try {
        const response = await ai.models.generateContent({
            model: model,
            contents: prompt,
            config: {
                systemInstruction: systemInstruction,
                temperature: 0.1,
            }
        });

        return response.text;
    } catch (error) {
        console.error("Error generating report:", error);
        throw new Error("Failed to generate the report from the findings.");
    }
};