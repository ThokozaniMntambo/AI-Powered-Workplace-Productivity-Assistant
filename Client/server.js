import "dotenv/config";
import express from "express";
import OpenAI from "openai";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const isProduction = process.env.NODE_ENV === "production";
const port = Number(process.env.PORT) || 5173;
const defaultModel = "gpt-4.1-mini";

const app = express();
app.use(express.json({ limit: "1mb" }));
app.use((error, _req, res, next) => {
  if (error instanceof SyntaxError) {
    return res.status(400).json({ error: "Invalid JSON request body." });
  }

  return next(error);
});

const toolInstructions = {
  summarizer:
    "Summarize workplace notes into concise bullets, decisions, risks, and action items.",
  planner:
    "Turn the user's work description into a practical task plan with priorities, owners, and next steps.",
  email:
    "Draft a polished workplace email. Keep it clear, professional, and easy to send.",
  chat:
    "Answer as a helpful workplace AI assistant. Be direct, practical, and concise.",
};

app.post("/api/generate", async (req, res) => {
  const apiKey = process.env.OPENAI_API_KEY;
  const model = process.env.OPENAI_MODEL || defaultModel;
  const { tool, prompt } = req.body ?? {};

  if (!apiKey || apiKey === "replace_this_with_your_openai_api_key") {
    return res.status(500).json({
      error: "Missing OPENAI_API_KEY. Add your key to the .env file and restart the dev server.",
    });
  }

  if (typeof prompt !== "string" || !prompt.trim()) {
    return res.status(400).json({ error: "Please enter some text before generating." });
  }

  const selectedTool =
    typeof tool === "string" && tool in toolInstructions ? tool : "chat";

  try {
    const client = new OpenAI({ apiKey });
    const response = await client.responses.create({
      model,
      input: [
        {
          role: "system",
          content: [
            "You are Aria, a workplace AI assistant.",
            toolInstructions[selectedTool],
            "Use markdown. Avoid filler. Make the result immediately useful.",
          ].join(" "),
        },
        {
          role: "user",
          content: prompt.trim(),
        },
      ],
      max_output_tokens: 700,
    });

    return res.json({ result: response.output_text });
  } catch (error) {
    const status =
      typeof error === "object" &&
      error !== null &&
      "status" in error &&
      typeof error.status === "number"
        ? error.status
        : 500;
    const message = error instanceof Error ? error.message : "The OpenAI request failed.";
    const detail =
      status === 401
        ? "OpenAI rejected the API key. Check .env, rotate the exposed key, then restart npm run dev."
        : status === 404
          ? `OpenAI could not find or access model "${model}". Try OPENAI_MODEL=${defaultModel} in .env, then restart npm run dev.`
          : message;

    console.error("OpenAI request failed:", message);
    return res.status(status).json({ error: detail });
  }
});

app.use("/api", (_req, res) => {
  res.status(404).json({ error: "API route not found. Make sure the dev server is running." });
});

if (isProduction) {
  app.use(express.static(path.join(__dirname, "dist")));
  app.get(/.*/, (_req, res) => {
    res.sendFile(path.join(__dirname, "dist", "index.html"));
  });
} else {
  const vite = await import("vite").then(({ createServer }) =>
    createServer({
      server: { middlewareMode: true },
      appType: "spa",
    }),
  );
  app.use(vite.middlewares);
}

app.listen(port, () => {
  console.log(`Aria Workplace AI running at http://127.0.0.1:${port}`);
});
