import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY environment variable is required');
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

// Structured Schemas for Gemini 3.5-flash response

const prosConsSchema = {
  type: Type.OBJECT,
  properties: {
    verdict: {
      type: Type.STRING,
      description: "A balanced, definitive recommended action and summary of why."
    },
    verdictScore: {
      type: Type.INTEGER,
      description: "AI's conviction level in this verdict from 0 (completely uncertain) to 100 (absolutely confident)."
    },
    summary: {
      type: Type.STRING,
      description: "A concise summary of the core tension or trade-off in this decision."
    },
    pros: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING, description: "A concise, impactful title (3-5 words)." },
          description: { type: Type.STRING, description: "A detailed explanation of why this is a benefit." },
          impact: { type: Type.INTEGER, description: "Importance weight on a scale from 1 (minor factor) to 5 (critical factor)." },
          category: { type: Type.STRING, description: "One-word domain classification (e.g., Financial, Personal, Career, Health, Time, Social)." }
        },
        required: ["title", "description", "impact", "category"]
      }
    },
    cons: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING, description: "A concise, impactful title (3-5 words)." },
          description: { type: Type.STRING, description: "A detailed explanation of why this is a drawback." },
          impact: { type: Type.INTEGER, description: "Importance weight on a scale from 1 (minor factor) to 5 (critical factor)." },
          category: { type: Type.STRING, description: "One-word domain classification (e.g., Financial, Personal, Career, Health, Time, Social)." }
        },
        required: ["title", "description", "impact", "category"]
      }
    },
    keyConsiderations: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "3 highly actionable questions or next steps the user should contemplate before pulling the trigger."
    }
  },
  required: ["verdict", "verdictScore", "summary", "pros", "cons", "keyConsiderations"]
};

const comparisonSchema = {
  type: Type.OBJECT,
  properties: {
    options: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "The list of option names being evaluated."
    },
    criteria: {
      type: Type.ARRAY,
      description: "5 key evaluation criteria with scoring and justifications for each option.",
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING, description: "Name of the criterion (e.g., Affordability, Long-term Value, Stress)." },
          description: { type: Type.STRING, description: "Detailed description of what this criterion measures." },
          ratings: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                option: { type: Type.STRING, description: "Name of the option (must match one of the options exactly)." },
                score: { type: Type.INTEGER, description: "A score from 1 (very poor) to 10 (outstanding) for this option." },
                justification: { type: Type.STRING, description: "Brief, professional explanation for the rating." }
              },
              required: ["option", "score", "justification"]
            }
          }
        },
        required: ["name", "description", "ratings"]
      }
    },
    recommendedOption: {
      type: Type.STRING,
      description: "The name of the option that represents the best choice based on overall score and criteria."
    },
    verdict: {
      type: Type.STRING,
      description: "Detailed, balanced explanation of why the recommended option is the superior choice."
    },
    keyTradeoffs: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "The 3 most critical trade-offs between these options that the user needs to accept."
    }
  },
  required: ["options", "criteria", "recommendedOption", "verdict", "keyTradeoffs"]
};

const swotSchema = {
  type: Type.OBJECT,
  properties: {
    strengths: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING, description: "Title of strength (3-5 words)." },
          description: { type: Type.STRING, description: "Detailed description of this internal factor." },
          significance: { type: Type.STRING, description: "High, Medium, or Low" }
        },
        required: ["title", "description", "significance"]
      }
    },
    weaknesses: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING, description: "Title of weakness (3-5 words)." },
          description: { type: Type.STRING, description: "Detailed description of this internal constraint." },
          significance: { type: Type.STRING, description: "High, Medium, or Low" }
        },
        required: ["title", "description", "significance"]
      }
    },
    opportunities: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING, description: "Title of opportunity (3-5 words)." },
          description: { type: Type.STRING, description: "Detailed description of this external development." },
          significance: { type: Type.STRING, description: "High, Medium, or Low" }
        },
        required: ["title", "description", "significance"]
      }
    },
    threats: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING, description: "Title of threat (3-5 words)." },
          description: { type: Type.STRING, description: "Detailed description of this external challenge." },
          significance: { type: Type.STRING, description: "High, Medium, or Low" }
        },
        required: ["title", "description", "significance"]
      }
    },
    actionableAdvice: {
      type: Type.OBJECT,
      properties: {
        leverageStrengths: { type: Type.STRING, description: "Strategy to maximize and leverage strengths." },
        mitigateWeaknesses: { type: Type.STRING, description: "Strategy to protect against or minimize weaknesses." },
        capitalizeOpportunities: { type: Type.STRING, description: "Strategy to capture external opportunities." },
        neutralizeThreats: { type: Type.STRING, description: "Strategy to guard against or neutralize external threats." }
      },
      required: ["leverageStrengths", "mitigateWeaknesses", "capitalizeOpportunities", "neutralizeThreats"]
    },
    overallVerdict: {
      type: Type.STRING,
      description: "A summary review of the SWOT matrix and final strategic recommendation."
    }
  },
  required: ["strengths", "weaknesses", "opportunities", "threats", "actionableAdvice", "overallVerdict"]
};

// API routes first
app.post('/api/analyze', async (req, res) => {
  const { type, context, options } = req.body;
  const decision = (req.body.decision || req.body.title || '');

  if (!decision || !decision.trim()) {
    return res.status(400).json({ error: 'Decision topic is required' });
  }

  if (!type || !['pros-cons', 'comparison', 'swot'].includes(type)) {
    return res.status(400).json({ error: 'Invalid analysis type requested' });
  }

  if (type === 'comparison' && (!options || !Array.isArray(options) || options.length < 2)) {
    return res.status(400).json({ error: 'At least 2 options are required for comparison analysis.' });
  }

  try {
    const ai = getGeminiClient();
    let prompt = '';
    let responseSchema: any = null;

    if (type === 'pros-cons') {
      prompt = `
        Perform a thorough, objective, and analytical Pros and Cons analysis for the following decision:
        Decision: "${decision}"
        Additional Context: "${context || 'None provided'}"
        
        Provide a structured breakdown including:
        - A list of major pros (benefits/upsides) with impact weights (1 to 5) and logical category tags.
        - A list of major cons (drawbacks/downsides) with impact weights (1 to 5) and logical category tags.
        - A final calculated Verdict and an AI conviction score (0 to 100) indicating confidence in this choice.
        - A summary statement and 3 key considerations/questions for the user.
        Be highly analytical, objective, and realistic. Avoid cliché advice; address the direct trade-offs.
      `;
      responseSchema = prosConsSchema;
    } else if (type === 'comparison') {
      prompt = `
        Evaluate and compare the following list of options for the decision:
        Decision Topic: "${decision}"
        Options to compare: ${options.map((o: string) => `"${o}"`).join(', ')}
        Additional Context: "${context || 'None provided'}"
        
        Evaluate the options across 5 diverse and logical criteria. For each option, provide:
        - A score from 1 (terrible) to 10 (perfect) for that option.
        - A brief explanation/justification of why that score was given.
        - A final recommendation naming the best option.
        - An overall verdict explaining why.
        - 3 key trade-offs between the choices.
        Strictly make sure to use exact option names from: ${options.join(', ')} in the ratings arrays.
      `;
      responseSchema = comparisonSchema;
    } else if (type === 'swot') {
      prompt = `
        Conduct a professional, strategic SWOT Analysis (Strengths, Weaknesses, Opportunities, Threats) for the following decision:
        Decision Topic/Alternative: "${decision}"
        Additional Context: "${context || 'None provided'}"
        
        Provide:
        - Strengths (Internal benefits, resources, immediate assets).
        - Weaknesses (Internal drawbacks, gaps, vulnerabilities).
        - Opportunities (External positive trends, market options, favorable changes).
        - Threats (External risks, market competition, negative factors).
        - Actionable Advice (Specifically how to leverage strengths, mitigate weaknesses, capitalize on opportunities, and neutralize threats).
        - Overall verdict and strategic advice.
      `;
      responseSchema = swotSchema;
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: responseSchema,
        temperature: 0.2, // low temperature for consistent, analytical results
      }
    });

    const jsonText = response.text?.trim() || '{}';
    const parsedData = JSON.parse(jsonText);

    return res.json({ success: true, type, data: parsedData });

  } catch (error: any) {
    console.error('Error during Gemini API analysis:', error);
    const message = error.message || 'An unexpected error occurred during analysis.';
    return res.status(500).json({ error: message });
  }
});

// Vite middleware for development, Static assets for production
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
