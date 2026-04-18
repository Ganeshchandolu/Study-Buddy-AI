import { useState } from "react";
import { ChevronLeft, ChevronRight, RotateCcw, Sparkles } from "lucide-react";
import { useDocument } from "@/context/DocumentContext";
import { invokeAI } from "@/lib/aiService";
import { toast } from "@/hooks/use-toast";

interface Card { question: string; answer: string; }

export default function Flashcards() {
  const { documentText } = useDocument();
  const [cards, setCards] = useState<Card[]>([]);
  const [current, setCurrent] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [loading, setLoading] = useState(false);

  const generate = async () => {
    setLoading(true);
    setCards([]);
    setCurrent(0);
    setFlipped(false);
    try {
      const result = await invokeAI([
        {
          role: "system",
          content: `Generate 8 flashcards from this document for studying. Return JSON array where each object has "question" and "answer" keys. Use ONLY document content.\n\nDocument:\n${documentText?.slice(0, 12000)}`,
        },
        { role: "user", content: "Generate flashcards." },
      ]);
      const cleaned = result.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
      const parsed = JSON.parse(cleaned);
      setCards(Array.isArray(parsed) ? parsed : parsed.flashcards || []);
    } catch {
      toast({ title: "Error", description: "Failed to generate flashcards.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  if (cards.length === 0) {
    return (
      <div className="animate-fade-in max-w-lg mx-auto flex flex-col items-center gap-6">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-foreground mb-2">Flashcards</h2>
          <p className="text-muted-foreground">Study with AI-generated Q&A cards</p>
        </div>
        <button
          onClick={generate}
          disabled={loading}
          className="bg-primary text-primary-foreground px-8 py-3 rounded-xl font-medium flex items-center gap-2 hover:opacity-90 transition-opacity disabled:opacity-40"
        >
          {loading ? (
            <>
              <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <Sparkles size={16} /> Generate Flashcards
            </>
          )}
        </button>
      </div>
    );
  }

  const card = cards[current];

  return (
    <div className="animate-fade-in max-w-lg mx-auto flex flex-col items-center gap-6">
      <div className="flex items-center justify-between w-full">
        <span className="text-sm text-muted-foreground">Card {current + 1} of {cards.length}</span>
        <button onClick={generate} className="text-sm text-muted-foreground hover:text-primary flex items-center gap-1 transition-colors">
          <RotateCcw size={12} /> New set
        </button>
      </div>

      <div
        onClick={() => setFlipped(!flipped)}
        className="glass-card-hover w-full aspect-[3/2] flex flex-col items-center justify-center p-8 cursor-pointer select-none"
        style={{ perspective: "1000px" }}
      >
        <div className={`transition-all duration-500 ${flipped ? "animate-flip-in" : "animate-fade-in"}`}>
          <span className="text-xs font-semibold text-primary uppercase tracking-wider mb-4 block">
            {flipped ? "Answer" : "Question"}
          </span>
          <p className="text-foreground text-lg font-medium text-center leading-relaxed">
            {flipped ? card.answer : card.question}
          </p>
        </div>
        <p className="text-muted-foreground/50 text-xs mt-6">Tap to flip</p>
      </div>

      <div className="flex items-center gap-4">
        <button
          onClick={() => { setCurrent((c) => Math.max(0, c - 1)); setFlipped(false); }}
          disabled={current === 0}
          className="p-3 rounded-xl glass-card hover:border-primary/30 transition-all disabled:opacity-30"
        >
          <ChevronLeft size={20} />
        </button>
        <div className="flex gap-1.5">
          {cards.map((_, i) => (
            <span key={i} className={`w-2 h-2 rounded-full transition-colors ${i === current ? "bg-primary" : "bg-border"}`} />
          ))}
        </div>
        <button
          onClick={() => { setCurrent((c) => Math.min(cards.length - 1, c + 1)); setFlipped(false); }}
          disabled={current === cards.length - 1}
          className="p-3 rounded-xl glass-card hover:border-primary/30 transition-all disabled:opacity-30"
        >
          <ChevronRight size={20} />
        </button>
      </div>
    </div>
  );
}
