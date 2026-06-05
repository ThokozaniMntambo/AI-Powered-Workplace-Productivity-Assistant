import { useMemo, useState } from "react";
import {
  BarChart3,
  CheckCircle2,
  FileText,
  Mail,
  MessageSquare,
  Send,
  Sparkles,
  Wand2,
} from "lucide-react";
import "./App.css";

type ToolKey = "summarizer" | "planner" | "email" | "chat";

const tools: Array<{
  key: ToolKey;
  title: string;
  description: string;
  icon: typeof FileText;
  placeholder: string;
}> = [
  {
    key: "summarizer",
    title: "Meeting Summarizer",
    description: "Turn notes and transcripts into crisp action summaries.",
    icon: FileText,
    placeholder: "Paste meeting notes, transcript snippets, or rough bullets...",
  },
  {
    key: "planner",
    title: "Task Planner",
    description: "Break messy work into owners, priorities, and next steps.",
    icon: CheckCircle2,
    placeholder: "Describe the work that needs planning...",
  },
  {
    key: "email",
    title: "Email Generator",
    description: "Draft polished workplace messages in seconds.",
    icon: Mail,
    placeholder: "Describe the email, audience, and tone...",
  },
  {
    key: "chat",
    title: "Workplace Chat",
    description: "Ask for help with writing, planning, or decisions.",
    icon: MessageSquare,
    placeholder: "Ask Aria anything about your work...",
  },
];

async function readApiResponse(response: Response) {
  const text = await response.text();

  if (!text) {
    return {};
  }

  try {
    return JSON.parse(text) as { result?: string; error?: string };
  } catch {
    throw new Error(
      "The server did not return JSON. Stop the current server and run `npm run dev` so the API backend starts.",
    );
  }
}

function App() {
  const [activeTool, setActiveTool] = useState<ToolKey>("summarizer");
  const [prompt, setPrompt] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const currentTool = tools.find((tool) => tool.key === activeTool) ?? tools[0];
  const Icon = currentTool.icon;

  const stats = useMemo(
    () => [
      { label: "Drafts today", value: "12" },
      { label: "Tasks planned", value: "38" },
      { label: "Hours saved", value: "6.5" },
    ],
    [],
  );

  async function generateOutput() {
    const trimmedPrompt = prompt.trim();

    if (!trimmedPrompt) {
      setError("Add some input before generating.");
      setOutput("");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          tool: activeTool,
          prompt: trimmedPrompt,
        }),
      });
      const data = await readApiResponse(response);

      if (!response.ok) {
        throw new Error(data.error || "The AI request failed.");
      }

      setOutput(data.result || "No result returned.");
    } catch (requestError) {
      setOutput("");
      const message = requestError instanceof Error ? requestError.message : "The AI request failed.";
      setError(
        message === "Failed to fetch"
          ? "Could not reach the local API server. Stop the current terminal and run `npm run dev`."
          : message,
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="app-shell">
      <aside className="sidebar" aria-label="Workspace navigation">
        <div className="brand">
          <div className="brand-mark">
            <Sparkles size={18} />
          </div>
          <div>
            <strong>Aria</strong>
            <span>Workplace AI</span>
          </div>
        </div>

        <nav className="nav-list">
          {tools.map((tool) => {
            const NavIcon = tool.icon;
            return (
              <button
                key={tool.key}
                className={tool.key === activeTool ? "nav-item active" : "nav-item"}
                type="button"
                onClick={() => {
                  setActiveTool(tool.key);
                  setOutput("");
                  setError("");
                }}
              >
                <NavIcon size={18} />
                <span>{tool.title}</span>
              </button>
            );
          })}
        </nav>
      </aside>

      <section className="workspace">
        <header className="topbar">
          <div>
            <p className="eyebrow">AI workplace assistant</p>
            <h1>Get from rough input to ready-to-use work.</h1>
          </div>
          <button className="send-button" type="button" onClick={generateOutput} disabled={loading}>
            <Wand2 size={18} />
            {loading ? "Generating..." : "Generate"}
          </button>
        </header>

        <section className="stats-grid" aria-label="Workspace metrics">
          {stats.map((stat) => (
            <article className="stat-card" key={stat.label}>
              <BarChart3 size={18} />
              <span>{stat.label}</span>
              <strong>{stat.value}</strong>
            </article>
          ))}
        </section>

        <section className="tool-panel">
          <div className="tool-header">
            <div className="tool-icon">
              <Icon size={22} />
            </div>
            <div>
              <h2>{currentTool.title}</h2>
              <p>{currentTool.description}</p>
            </div>
          </div>

          <div className="editor-grid">
            <label className="input-panel">
              <span>Input</span>
              <textarea
                value={prompt}
                onChange={(event) => setPrompt(event.target.value)}
                placeholder={currentTool.placeholder}
                disabled={loading}
              />
            </label>

            <section className="output-panel" aria-live="polite">
              <span>Output</span>
              {error ? (
                <p className="error-message">{error}</p>
              ) : loading ? (
                <p>Generating with OpenAI...</p>
              ) : output ? (
                <pre>{output}</pre>
              ) : (
                <p>
                  Your generated result will appear here. Add source material, then press Generate.
                </p>
              )}
            </section>
          </div>

          <div className="panel-actions">
            <button
              className="secondary-button"
              type="button"
              onClick={() => {
                setPrompt("");
                setOutput("");
                setError("");
              }}
              disabled={loading}
            >
              Clear input
            </button>
            <button
              className="primary-button"
              type="button"
              onClick={generateOutput}
              disabled={loading}
            >
              <Send size={16} />
              {loading ? "Generating..." : "Generate output"}
            </button>
          </div>
        </section>
      </section>
    </main>
  );
}

export default App;
