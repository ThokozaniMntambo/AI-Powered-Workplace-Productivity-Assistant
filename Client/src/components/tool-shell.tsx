import { useState, type ReactNode } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import { Markdown } from "@/components/markdown";

export function ToolPageShell({
  icon,
  title,
  description,
  children,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 px-4 py-8 md:px-8 md:py-10">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
          {icon}
        </div>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
      </div>
      {children}
    </div>
  );
}

export function OutputCard({
  loading,
  result,
  emptyHint,
}: {
  loading: boolean;
  result: string | null;
  emptyHint: string;
}) {
  return (
    <Card className="min-h-[280px]">
      <CardHeader>
        <CardTitle className="text-base">AI Output</CardTitle>
        <CardDescription>Review, copy, and refine as needed.</CardDescription>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="flex h-40 flex-col items-center justify-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-5 w-5 animate-spin text-primary" />
            Generating with Aria…
          </div>
        ) : result ? (
          <Markdown>{result}</Markdown>
        ) : (
          <p className="text-sm text-muted-foreground">{emptyHint}</p>
        )}
      </CardContent>
    </Card>
  );
}

export function useAiAction<TInput>(fn: (input: TInput) => Promise<{ result: string }>) {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const run = async (input: TInput) => {
    setLoading(true);
    try {
      const res = await fn(input);
      setResult(res.result);
    } finally {
      setLoading(false);
    }
  };
  return { loading, result, run };
}
