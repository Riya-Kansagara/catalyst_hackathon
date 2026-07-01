import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

// Load environment variables
dotenv.config();

// Verify API key is present
const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  console.warn("WARNING: GEMINI_API_KEY environment variable is not set. API requests will fail.");
}

// Initialize Gemini Client
const ai = new GoogleGenAI({
  apiKey: apiKey || "",
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

const app = express();
const PORT = 3000;

app.use(express.json());

// API: Generate full syllabus
app.post("/api/generate-syllabus", async (req, res) => {
  try {
    const { topic, level, durationWeeks, weeklyEffort, format, technologies } = req.body;

    if (!topic) {
      return res.status(400).json({ error: "Topic is required" });
    }

    const techString = technologies && technologies.length > 0 ? technologies.join(", ") : "None specified";

    const prompt = `You are a world-class educational consultant, instructional designer, and syllabus expert.
Generate a complete, highly structured week-by-week syllabus on the topic: "${topic}".

Target Parameters:
- Difficulty Level: ${level || 'balanced'}
- Duration: ${durationWeeks || 8} weeks
- Study Commitment: ${weeklyEffort || '5-8 hours/week'}
- Instructional Approach: ${format || 'balanced'} style
- Key skills & tech to emphasize: ${techString}

Make sure every single week is filled with realistic, modern, and high-impact topics appropriate for the year 2026. The weekly project must be extremely practical (build-to-learn), and the recommended resources must refer to real and highly reputable learning avenues (documentation, books, tutorials).

Ensure your output adheres perfectly to the requested JSON structure.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            overview: {
              type: Type.STRING,
              description: "A comprehensive description of the entire course, summarizing its objectives and value proposition in 3-4 sentences."
            },
            targetAudienceText: {
              type: Type.STRING,
              description: "A description of the ideal students, expected prerequisites, and entry requirements."
            },
            industryConnectionText: {
              type: Type.STRING,
              description: "An analysis of how this syllabus connects directly to current industry trends, job market demands, and modern technical standard requirements in 2026."
            },
            weeks: {
              type: Type.ARRAY,
              description: "The list of weeks composing the syllabus.",
              items: {
                type: Type.OBJECT,
                properties: {
                  weekNumber: {
                    type: Type.INTEGER,
                    description: "The 1-based index of the week."
                  },
                  title: {
                    type: Type.STRING,
                    description: "A compelling and clear title for the week."
                  },
                  focus: {
                    type: Type.STRING,
                    description: "A 1-sentence description of what this week is focused on."
                  },
                  learningObjectives: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "3 to 5 clear, action-oriented learning outcomes for the week."
                  },
                  topics: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "The key sub-topics or concepts covered in this week's lessons."
                  },
                  project: {
                    type: Type.OBJECT,
                    properties: {
                      title: { type: Type.STRING, description: "A realistic, industry-relevant assignment, lab, or mini-project title." },
                      description: { type: Type.STRING, description: "A detailed prompt for the practical project, explaining what the student needs to build or solve." },
                      deliverables: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                        description: "The exact deliverables required from the student."
                      }
                    },
                    required: ["title", "description", "deliverables"]
                  },
                  resources: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        title: { type: Type.STRING, description: "An actual high-quality, reputable tutorial, documentation page, book, or video course name." },
                        type: { type: Type.STRING, description: "Must be one of: 'video', 'article', 'documentation', 'book'." },
                        description: { type: Type.STRING, description: "A sentence explaining why this resource is useful and what it covers." }
                      },
                      required: ["title", "type", "description"]
                    }
                  },
                  industryAlignment: {
                    type: Type.STRING,
                    description: "Explains how the material taught in this week directly translates to tools, skills, or workflows used in the industry workforce."
                  }
                },
                required: ["weekNumber", "title", "focus", "learningObjectives", "topics", "project", "resources", "industryAlignment"]
              }
            }
          },
          required: ["overview", "targetAudienceText", "industryConnectionText", "weeks"]
        }
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error("No response received from Gemini API");
    }

    const syllabusData = JSON.parse(text.trim());
    res.json(syllabusData);
  } catch (error: any) {
    console.error("Syllabus generation error:", error);
    res.status(500).json({ error: error?.message || "Failed to generate syllabus" });
  }
});

// API: Generate a Quiz for a specific week
app.post("/api/generate-quiz", async (req, res) => {
  try {
    const { weekNumber, weekTitle, topics, learningObjectives } = req.body;

    if (!weekTitle || !topics) {
      return res.status(400).json({ error: "Week details are required to generate a quiz." });
    }

    const prompt = `You are an expert assessment generator. Create a high-quality 5-question multiple choice quiz testing understanding of Week ${weekNumber || 1}: "${weekTitle}".
Topics covered: ${topics.join(", ")}.
Learning objectives: ${learningObjectives ? learningObjectives.join(", ") : "Not specified"}.

For each question, formulate challenging, non-obvious multiple-choice questions. Provide exactly 4 distinct options, indicate the correct 0-based option index, and supply a robust, highly educational explanation for why that option is correct and why other answers are incorrect.

Generate the output matching the requested JSON structure exactly.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            weekNumber: { type: Type.INTEGER },
            questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  question: { type: Type.STRING },
                  options: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "Exactly 4 options"
                  },
                  answerIndex: { type: Type.INTEGER, description: "0-based correct answer index" },
                  explanation: { type: Type.STRING }
                },
                required: ["question", "options", "answerIndex", "explanation"]
              }
            }
          },
          required: ["weekNumber", "questions"]
        }
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error("No response received from Gemini API for Quiz");
    }

    res.json(JSON.parse(text.trim()));
  } catch (error: any) {
    console.error("Quiz generation error:", error);
    res.status(500).json({ error: error?.message || "Failed to generate quiz" });
  }
});

// API: Generate a Lesson Plan for a specific week
app.post("/api/generate-lesson-plan", async (req, res) => {
  try {
    const { weekNumber, weekTitle, topics, learningObjectives } = req.body;

    if (!weekTitle || !topics) {
      return res.status(400).json({ error: "Week details are required to generate a lesson plan." });
    }

    const prompt = `You are a master teacher and workshop facilitator. Generate an extremely detailed, practical lesson plan/workshop agenda for Week ${weekNumber || 1}: "${weekTitle}".
The lesson is designed as a structured 2-hour learning experience.
Topics: ${topics.join(", ")}.
Objectives: ${learningObjectives ? learningObjectives.join(", ") : "Not specified"}.

Divide the 120 minutes into 3 to 5 logical sections (e.g., Warm-up, Core Concepts explanation, Code-along/Live demonstration, Team activity, Wrap-up & Project briefing). For each section, provide specific duration in minutes, detailed speaking notes or talking points, and an interactive group activity or prompt.

Generate the output matching the requested JSON structure exactly.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            weekNumber: { type: Type.INTEGER },
            title: { type: Type.STRING },
            overview: { type: Type.STRING, description: "A high level introduction and classroom context overview." },
            sections: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  durationMinutes: { type: Type.INTEGER },
                  talkingPoints: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "Instructors key lecture concepts, talking points, or analogies."
                  },
                  activity: { type: Type.STRING, description: "An interactive action, question, or sandbox lab for the class." }
                },
                required: ["title", "durationMinutes", "talkingPoints"]
              }
            }
          },
          required: ["weekNumber", "title", "overview", "sections"]
        }
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error("No response received from Gemini API for Lesson Plan");
    }

    res.json(JSON.parse(text.trim()));
  } catch (error: any) {
    console.error("Lesson plan generation error:", error);
    res.status(500).json({ error: error?.message || "Failed to generate lesson plan" });
  }
});

// API: Generate a Project Rubric
app.post("/api/generate-rubric", async (req, res) => {
  try {
    const { weekNumber, projectTitle, projectDescription, projectDeliverables } = req.body;

    if (!projectTitle || !projectDescription) {
      return res.status(400).json({ error: "Project details are required to generate a rubric." });
    }

    const prompt = `You are an educational grader and standards auditor.
Generate a structured, professional grading rubric for the project of Week ${weekNumber || 1}: "${projectTitle}".
Project Description: "${projectDescription}".
Deliverables: ${projectDeliverables ? projectDeliverables.join(", ") : "Not specified"}.

Create 4 core rubric criteria (e.g. "Functional Correctness", "Architecture & Style", "User Experience", "Adherence to Deliverables"). For each criterion, describe exactly what qualifies as Excellent (A grade), Good (B grade), Satisfactory (C grade), and Poor (D/F grade).

Generate the output matching the requested JSON structure exactly.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            weekNumber: { type: Type.INTEGER },
            projectTitle: { type: Type.STRING },
            criteria: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  criterion: { type: Type.STRING, description: "The name of the assessment criteria." },
                  excellent: { type: Type.STRING, description: "Fulfillment for Excellent marks." },
                  good: { type: Type.STRING, description: "Fulfillment for Good marks." },
                  satisfactory: { type: Type.STRING, description: "Fulfillment for Satisfactory marks." },
                  poor: { type: Type.STRING, description: "Fulfillment for Poor/Failed marks." }
                },
                required: ["criterion", "excellent", "good", "satisfactory", "poor"]
              }
            }
          },
          required: ["weekNumber", "projectTitle", "criteria"]
        }
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error("No response received from Gemini API for Rubric");
    }

    res.json(JSON.parse(text.trim()));
  } catch (error: any) {
    console.error("Rubric generation error:", error);
    res.status(500).json({ error: error?.message || "Failed to generate grading rubric" });
  }
});

// Serve frontend with Vite in development, or Express static in production
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite development server middleware loaded.");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Serving production build from:", distPath);
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
