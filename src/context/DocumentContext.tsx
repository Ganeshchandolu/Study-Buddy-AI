import React, { createContext, useContext, useState, useCallback } from "react";

interface DocumentState {
  fileName: string | null;
  documentText: string | null;
  isLoading: boolean;
  setDocument: (name: string, text: string) => void;
  clearDocument: () => void;
  setLoading: (v: boolean) => void;
}

const DocumentContext = createContext<DocumentState | null>(null);

export const useDocument = () => {
  const ctx = useContext(DocumentContext);
  if (!ctx) throw new Error("useDocument must be used within DocumentProvider");
  return ctx;
};

export const DocumentProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [fileName, setFileName] = useState<string | null>(null);
  const [documentText, setDocumentText] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const setDocument = useCallback((name: string, text: string) => {
    setFileName(name);
    setDocumentText(text);
  }, []);

  const clearDocument = useCallback(() => {
    setFileName(null);
    setDocumentText(null);
  }, []);

  return (
    <DocumentContext.Provider value={{ fileName, documentText, isLoading, setDocument, clearDocument, setLoading: setIsLoading }}>
      {children}
    </DocumentContext.Provider>
  );
};
