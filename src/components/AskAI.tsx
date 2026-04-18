import { useState } from "react";
import { Search, Sparkles, BookOpen, Globe } from "lucide-react";
import { useDocument } from "@/context/DocumentContext";
import { invokeAI } from "@/lib/aiService";
import { toast } from "@/hooks/use-toast";

export default function AskAI() {
  const { documentText } = useDocument();
  const [query, setQuery] = useState("");
  const [response, setResponse] = useState<{ answer: string; keyPoints: string[]; explanation: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<"document" | "general">("document");

  const handleAsk = async () => {
    if (!query.trim()) return;
    setLoading(true);
    setResponse(null);
    try {
      const systemPrompt = mode === "document"
        ? `You are an AI tutor. Answer ONLY using the provided document content. Structure your response as JSON with keys: "answer" (direct answer), "keyPoints" (array of bullet strings), "explanation" (simple explanation). Document content:\n\n${documentText?.slice(0, 12000)}`
        : `You are a helpful AI tutor. Structure your response as JSON with keys: "answer" (direct answer), "keyPoints" (array of bullet strings), "explanation" (simple explanation).`;

      const result = await invokeAI([
        { role: "system", content: systemPrompt },
        { role: "user", content: query },
      ]);

      try {
        const cleaned = result.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
        const parsed = JSON.parse(cleaned);
        setResponse(parsed);
      } catch {
        setResponse({ answer: result, keyPoints: [], explanation: "" });
      }
    } catch (e: any) {
      toast({ title: "Error", description: e.message || "Failed to get answer", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade-in max-w-2xl mx-auto flex flex-col gap-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-foreground mb-2">Ask Your Document</h2>
        <p className="text-muted-foreground">Get instant answers from your uploaded content</p>
      </div>

      <div className="flex justify-center gap-2 mb-2">
        <button
          onClick={() => setMode("document")}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium transition-all ${mode === "document" ? "bg-primary/15 text-primary" : "text-muted-foreground hover:text-foreground"}`}
        >
          <BookOpen size={14} /> Document Mode
        </button>
        <button
          onClick={() => setMode("general")}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium transition-all ${mode === "general" ? "bg-primary/15 text-primary" : "text-muted-foreground hover:text-foreground"}`}
        >
          <Globe size={14} /> General AI
        </button>
      </div>

      <div className="glass-card p-2 flex items-center gap-2">
        <Search className="text-muted-foreground ml-3" size={20} />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleAsk()}
          placeholder="Ask anything about your document..."
          className="flex-1 bg-transparent py-3 px-2 text-foreground placeholder:text-muted-foreground focus:outline-none"
        />
        <button
          onClick={handleAsk}
          disabled={loading || !query.trim()}
          className="bg-primary text-primary-foreground px-5 py-2.5 rounded-xl font-medium text-sm flex items-center gap-2 hover:opacity-90 transition-opacity disabled:opacity-40"
        >
          <Sparkles size={14} />
          {loading ? "Thinking..." : "Ask"}
        </button>
      </div>

      {loading && (
        <div className="flex justify-center py-8">
          <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
        </div>
      )}

      {response && (
        <div className="animate-slide-up flex flex-col gap-4">
          <div className="glass-card p-6">
            <h3 className="text-sm font-semibold text-primary mb-2 uppercase tracking-wider">Answer</h3>
            <p className="text-foreground leading-relaxed">{response.answer}</p>
          </div>

          {response.keyPoints.length > 0 && (
            <div className="glass-card p-6">
              <h3 className="text-sm font-semibold text-primary mb-3 uppercase tracking-wider">Key Points</h3>
              <ul className="space-y-2">
                {response.keyPoints.map((pt, i) => (
                  <li key={i} className="flex items-start gap-2 text-foreground/90">
                    <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-primary flex-shrink-0" />
                    {pt}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {response.explanation && (
            <div className="glass-card p-6">
              <h3 className="text-sm font-semibold text-primary mb-2 uppercase tracking-wider">Simple Explanation</h3>
              <p className="text-foreground/90 leading-relaxed">{response.explanation}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
