import { useState } from "react";
import { DocumentProvider, useDocument } from "@/context/DocumentContext";
import FloatingDock from "@/components/FloatingDock";
import FileUpload from "@/components/FileUpload";
import AskAI from "@/components/AskAI";
import AIChat from "@/components/AIChat";
import Summaries from "@/components/Summaries";
import QuizGenerator from "@/components/QuizGenerator";
import Flashcards from "@/components/Flashcards";

type Tab = "upload" | "ask" | "chat" | "summary" | "quiz" | "flashcards";

function AppContent() {
  const { documentText } = useDocument();
  const [tab, setTab] = useState<Tab>("upload");

  const renderTab = () => {
    switch (tab) {
      case "upload": return <FileUpload />;
      case "ask": return <AskAI />;
      case "chat": return <AIChat />;
      case "summary": return <Summaries />;
      case "quiz": return <QuizGenerator />;
      case "flashcards": return <Flashcards />;
    }
  };

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Ambient background */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] bg-primary/5 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[400px] h-[400px] bg-primary/3 rounded-full blur-[100px]" />
      </div>

      {/* Header */}
      <header className="relative z-10 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <img
            src="/logo.png"
            alt="StudyBuddy AI Logo"
            className="w-8 h-8 object-contain drop-shadow-[0_0_8px_hsl(38,92%,55%,0.6)]"
          />
          <span className="text-xl font-bold gradient-text">StudyBuddy</span>
          <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium">AI</span>
        </div>
        {documentText && (
          <span className="text-xs text-muted-foreground">Document loaded ✓</span>
        )}
      </header>

      {/* Main content */}
      <main className="relative z-10 px-6 pt-8 pb-32 max-w-4xl mx-auto">
        {renderTab()}
      </main>

      <FloatingDock active={tab} onChange={setTab} hasDocument={!!documentText} />
    </div>
  );
}

export default function Index() {
  return (
    <DocumentProvider>
      <AppContent />
    </DocumentProvider>
  );
}
