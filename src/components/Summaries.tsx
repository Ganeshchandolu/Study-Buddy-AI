import { useState } from "react";
import { FileText, List, AlignLeft, BookOpen } from "lucide-react";
import { useDocument } from "@/context/DocumentContext";
import { invokeAI } from "@/lib/aiService";
import { toast } from "@/hooks/use-toast";

type SummaryType = "bullet" | "short" | "detailed";

export default function Summaries() {
  const { documentText } = useDocument();
  const [summaryType, setSummaryType] = useState<SummaryType>("bullet");
  const [summary, setSummary] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const generate = async (type: SummaryType) => {
    setSummaryType(type);
    setLoading(true);
    setSummary(null);
    const prompts: Record<SummaryType, string> = {
      bullet: "Create a concise bullet-point summary of the following document. Use • for each point.",
      short: "Write a short 2-3 paragraph summary of this document.",
      detailed: "Write a detailed, comprehensive explanation of this document covering all major topics.",
    };
    try {
      const result = await invokeAI([
        { role: "system", content: `You are an AI tutor that summarizes documents. ${prompts[type]}\n\nDocument:\n${documentText?.slice(0, 12000)}` },
        { role: "user", content: "Generate the summary." },
      ]);
      setSummary(result);
    } catch (e: any) {
      toast({ title: "Error", description: e.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const tabs: { id: SummaryType; icon: React.ElementType; label: string }[] = [
    { id: "bullet", icon: List, label: "Bullet Points" },
    { id: "short", icon: AlignLeft, label: "Short Summary" },
    { id: "detailed", icon: BookOpen, label: "Detailed" },
  ];

  return (
    <div className="animate-fade-in max-w-2xl mx-auto flex flex-col gap-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-foreground mb-2">Document Summary</h2>
        <p className="text-muted-foreground">Generate different types of summaries</p>
      </div>

      <div className="flex justify-center gap-2">
        {tabs.map(({ id, icon: Icon, label }) => (
          <button
            key={id}
            onClick={() => generate(id)}
            disabled={loading}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-all ${
              summaryType === id && summary ? "bg-primary/15 text-primary" : "text-muted-foreground hover:text-foreground glass-card-hover"
            } disabled:opacity-40`}
          >
            <Icon size={16} /> {label}
          </button>
        ))}
      </div>

      {loading && (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
        </div>
      )}

      {summary && !loading && (
        <div className="animate-slide-up glass-card p-6">
          <div className="flex items-center gap-2 mb-4">
            <FileText size={16} className="text-primary" />
            <span className="text-sm font-semibold text-primary uppercase tracking-wider">
              {tabs.find((t) => t.id === summaryType)?.label}
            </span>
          </div>
          <div className="text-foreground/90 leading-relaxed whitespace-pre-wrap">{summary}</div>
        </div>
      )}
    </div>
  );
}
