import { useState, useCallback } from "react";
import { Upload, FileText, X, CheckCircle } from "lucide-react";
import { useDocument } from "@/context/DocumentContext";
import { extractTextFromPdf, extractTextFromTxt } from "@/lib/pdfExtract";
import { toast } from "@/hooks/use-toast";

export default function FileUpload() {
  const { fileName, setDocument, clearDocument, setLoading } = useDocument();
  const [progress, setProgress] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [processing, setProcessing] = useState(false);

  const handleFile = useCallback(async (file: File) => {
    const isPdf = file.type === "application/pdf";
    const isTxt = file.type === "text/plain" || file.name.endsWith(".txt") || file.name.endsWith(".md");
    if (!isPdf && !isTxt) {
      toast({ title: "Unsupported file", description: "Please upload a PDF or text file.", variant: "destructive" });
      return;
    }
    setProcessing(true);
    setLoading(true);
    setProgress(0);
    try {
      const text = isPdf
        ? await extractTextFromPdf(file, setProgress)
        : await extractTextFromTxt(file);
      setDocument(file.name, text);
      setProgress(100);
      toast({ title: "Document loaded!", description: `${file.name} is ready for studying.` });
    } catch (e: any) {
      toast({ title: "Error", description: e.message || "Failed to read file.", variant: "destructive" });
    } finally {
      setProcessing(false);
      setLoading(false);
    }
  }, [setDocument, setLoading]);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  if (fileName) {
    return (
      <div className="animate-fade-in flex flex-col items-center gap-6 max-w-lg mx-auto">
        <div className="glass-card p-8 w-full flex flex-col items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center">
            <CheckCircle className="text-primary" size={32} />
          </div>
          <div className="text-center">
            <p className="text-foreground font-semibold text-lg">{fileName}</p>
            <p className="text-muted-foreground text-sm mt-1">Document loaded — use the dock below to explore!</p>
          </div>
          <button
            onClick={clearDocument}
            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-destructive transition-colors"
          >
            <X size={14} /> Remove document
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in flex flex-col items-center gap-6 max-w-lg mx-auto">
      <div className="text-center mb-4">
        <h1 className="text-4xl font-bold gradient-text mb-3">AI Study Buddy</h1>
        <p className="text-muted-foreground text-lg">Upload a document and let AI be your personal tutor</p>
      </div>

      <label
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={`
          glass-card w-full p-12 flex flex-col items-center gap-4 cursor-pointer transition-all duration-300
          ${dragging ? "border-primary/60 shadow-[0_0_40px_-10px_hsl(var(--primary)/0.4)]" : "hover:border-primary/30"}
        `}
      >
        <input
          type="file"
          className="hidden"
          accept=".pdf,.txt,.md"
          onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
        />
        <div className={`w-20 h-20 rounded-2xl flex items-center justify-center transition-colors ${dragging ? "bg-primary/20" : "bg-secondary"}`}>
          {processing ? (
            <FileText className="text-primary animate-pulse" size={36} />
          ) : (
            <Upload className={`transition-colors ${dragging ? "text-primary" : "text-muted-foreground"}`} size={36} />
          )}
        </div>
        {processing ? (
          <div className="w-full max-w-xs">
            <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
              <div className="h-full bg-primary rounded-full transition-all duration-300" style={{ width: `${progress}%` }} />
            </div>
            <p className="text-sm text-muted-foreground text-center mt-2">Extracting text... {progress}%</p>
          </div>
        ) : (
          <>
            <p className="text-foreground font-medium">Drop your document here</p>
            <p className="text-muted-foreground text-sm">PDF or Text files supported</p>
          </>
        )}
      </label>
    </div>
  );
}
