import { useState } from "react";
import { PDFUploader } from "./components/PDFUploader";
import { TestMode } from "./components/TestMode";
import { ResultsDisplay } from "./components/ResultsDisplay";
import { Button } from "./components/ui/button";
import { Upload, FileText, Clock, CheckCircle } from "lucide-react";

export interface Question {
  id: number;
  question: string;
  options: string[];
  correctAnswer: number;
  userAnswer?: number;
}

export interface QuizResult {
  score: number;
  total: number;
  percentage: number;
  questions: Question[];
}

type AppState = "upload" | "test" | "results";

function App() {
  const [appState, setAppState] = useState<AppState>("upload");
  const [extractedText, setExtractedText] = useState("");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [result, setResult] = useState<QuizResult | null>(null);

  const handleTextExtracted = (text: string) => {
    setExtractedText(text);
  };

  const handleQuizGenerated = (generatedQuestions: Question[]) => {
    setQuestions(generatedQuestions);
    setAppState("test");
  };

  const handleTestSubmit = (quizResult: QuizResult) => {
    setResult(quizResult);
    setAppState("results");
  };

  const handleStartOver = () => {
    setAppState("upload");
    setExtractedText("");
    setQuestions([]);
    setResult(null);
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="w-6 h-6 text-blue-600" />
            <h1 className="text-xl font-bold text-gray-900">PDF QuizGen</h1>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-500">
            {appState === "upload" && (
              <>
                <Upload className="w-4 h-4" />
                <span>Upload PDF</span>
              </>
            )}
            {appState === "test" && (
              <>
                <Clock className="w-4 h-4" />
                <span>Test Mode</span>
              </>
            )}
            {appState === "results" && (
              <>
                <CheckCircle className="w-4 h-4" />
                <span>Results</span>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 py-8">
        {appState === "upload" && (
          <PDFUploader
            onTextExtracted={handleTextExtracted}
            onQuizGenerated={handleQuizGenerated}
          />
        )}
        {appState === "test" && (
          <TestMode questions={questions} onSubmit={handleTestSubmit} />
        )}
        {appState === "results" && result && (
          <ResultsDisplay result={result} onStartOver={handleStartOver} />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200 mt-auto">
        <div className="max-w-4xl mx-auto px-4 py-4 text-center text-sm text-gray-500">
          PDF QuizGen — Turn your documents into interactive quizzes
        </div>
      </footer>
    </div>
  );
}

export default App;