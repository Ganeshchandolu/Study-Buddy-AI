import { useState } from "react";
import { HelpCircle, CheckCircle, XCircle, RotateCcw, Sparkles } from "lucide-react";
import { useDocument } from "@/context/DocumentContext";
import { invokeAI } from "@/lib/aiService";
import { toast } from "@/hooks/use-toast";

interface Question {
  question: string;
  options: string[];
  correct: number;
  explanation: string;
}

export default function QuizGenerator() {
  const { documentText } = useDocument();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [finished, setFinished] = useState(false);
  const [loading, setLoading] = useState(false);

  const generate = async () => {
    setLoading(true);
    setQuestions([]);
    setCurrentQ(0);
    setScore(0);
    setFinished(false);
    setSelected(null);
    setAnswered(false);
    try {
      const result = await invokeAI([
        {
          role: "system",
          content: `Generate exactly 5 multiple-choice questions from this document. Return JSON array where each object has: "question" (string), "options" (array of 4 strings), "correct" (0-based index of correct answer), "explanation" (why the correct answer is right). ONLY use document content.\n\nDocument:\n${documentText?.slice(0, 12000)}`,
        },
        { role: "user", content: "Generate the quiz questions." },
      ]);
      const cleaned = result.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
      const parsed = JSON.parse(cleaned);
      setQuestions(Array.isArray(parsed) ? parsed : parsed.questions || []);
    } catch (e: any) {
      toast({ title: "Error", description: "Failed to generate quiz. Try again.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleSelect = (idx: number) => {
    if (answered) return;
    setSelected(idx);
    setAnswered(true);
    if (idx === questions[currentQ].correct) setScore((s) => s + 1);
  };

  const next = () => {
    if (currentQ + 1 >= questions.length) {
      setFinished(true);
    } else {
      setCurrentQ((c) => c + 1);
      setSelected(null);
      setAnswered(false);
    }
  };

  if (questions.length === 0) {
    return (
      <div className="animate-fade-in max-w-lg mx-auto flex flex-col items-center gap-6">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-foreground mb-2">Quiz Mode</h2>
          <p className="text-muted-foreground">Test your knowledge with AI-generated questions</p>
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
              <Sparkles size={16} /> Generate Quiz
            </>
          )}
        </button>
      </div>
    );
  }

  if (finished) {
    return (
      <div className="animate-slide-up max-w-lg mx-auto flex flex-col items-center gap-6">
        <div className="glass-card p-8 text-center w-full">
          <div className="text-5xl font-bold gradient-text mb-2">{score}/{questions.length}</div>
          <p className="text-muted-foreground text-lg">
            {score === questions.length ? "Perfect score! 🎉" : score >= questions.length * 0.6 ? "Good job! 👍" : "Keep studying! 📚"}
          </p>
        </div>
        <button onClick={generate} className="flex items-center gap-2 text-primary hover:underline">
          <RotateCcw size={14} /> Try another quiz
        </button>
      </div>
    );
  }

  const q = questions[currentQ];

  return (
    <div className="animate-fade-in max-w-lg mx-auto flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <span className="text-sm text-muted-foreground">Question {currentQ + 1} of {questions.length}</span>
        <span className="text-sm text-primary font-medium">Score: {score}</span>
      </div>

      <div className="glass-card p-6">
        <div className="flex items-start gap-3 mb-6">
          <HelpCircle className="text-primary flex-shrink-0 mt-0.5" size={20} />
          <p className="text-foreground font-medium text-lg">{q.question}</p>
        </div>

        <div className="space-y-3">
          {q.options.map((opt, i) => {
            let classes = "glass-card-hover p-4 text-left w-full text-sm transition-all cursor-pointer";
            if (answered) {
              if (i === q.correct) classes = "glass-card p-4 text-left w-full text-sm border-success/50 bg-success/10";
              else if (i === selected) classes = "glass-card p-4 text-left w-full text-sm border-destructive/50 bg-destructive/10";
            }
            return (
              <button key={i} onClick={() => handleSelect(i)} className={classes}>
                <span className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-full border border-border flex items-center justify-center text-xs font-medium">
                    {String.fromCharCode(65 + i)}
                  </span>
                  <span className="text-foreground/90">{opt}</span>
                  {answered && i === q.correct && <CheckCircle size={16} className="ml-auto text-success" />}
                  {answered && i === selected && i !== q.correct && <XCircle size={16} className="ml-auto text-destructive" />}
                </span>
              </button>
            );
          })}
        </div>

        {answered && (
          <div className="mt-4 p-4 rounded-xl bg-secondary/50 text-sm text-foreground/80 animate-fade-in">
            {q.explanation}
          </div>
        )}
      </div>

      {answered && (
        <button
          onClick={next}
          className="bg-primary text-primary-foreground px-6 py-2.5 rounded-xl font-medium mx-auto hover:opacity-90 transition-opacity"
        >
          {currentQ + 1 >= questions.length ? "See Results" : "Next Question"}
        </button>
      )}
    </div>
  );
}
