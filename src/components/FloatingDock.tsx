import { Upload, Search, MessageSquare, FileText, HelpCircle, Layers } from "lucide-react";

type Tab = "upload" | "ask" | "chat" | "summary" | "quiz" | "flashcards";

interface Props {
  active: Tab;
  onChange: (tab: Tab) => void;
  hasDocument: boolean;
}

const tabs: { id: Tab; icon: React.ElementType; label: string }[] = [
  { id: "upload", icon: Upload, label: "Upload" },
  { id: "ask", icon: Search, label: "Ask AI" },
  { id: "chat", icon: MessageSquare, label: "Chat" },
  { id: "summary", icon: FileText, label: "Summary" },
  { id: "quiz", icon: HelpCircle, label: "Quiz" },
  { id: "flashcards", icon: Layers, label: "Cards" },
];

export default function FloatingDock({ active, onChange, hasDocument }: Props) {
  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50">
      <div className="glass-card flex items-center gap-1 p-1.5 shadow-2xl shadow-background/80">
        {tabs.map(({ id, icon: Icon, label }) => {
          const disabled = id !== "upload" && !hasDocument;
          const isActive = active === id;
          return (
            <button
              key={id}
              onClick={() => !disabled && onChange(id)}
              disabled={disabled}
              className={`
                relative flex flex-col items-center gap-0.5 px-4 py-2 rounded-xl text-xs font-medium transition-all duration-300
                ${isActive ? "bg-primary/15 text-primary" : disabled ? "text-muted-foreground/30 cursor-not-allowed" : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"}
              `}
            >
              <Icon size={18} strokeWidth={isActive ? 2.5 : 2} />
              <span>{label}</span>
              {isActive && (
                <span className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-primary shadow-[0_0_8px_hsl(var(--primary))]" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
