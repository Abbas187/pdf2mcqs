import { useState, useRef } from "react";
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Upload, FileText, ChevronDown, ChevronUp, Sparkles, AlertCircle } from "lucide-react";
import { extractPDFText } from "../utils/pdfExtractor";
import { generateMCQs } from "../utils/mcqGenerator";
import type { Question } from "../App";

interface PDFUploaderProps {
  onTextExtracted: (text: string) => void;
  onQuizGenerated: (questions: Question[]) => void;
}

export function PDFUploader({ onTextExtracted, onQuizGenerated }: PDFUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [extractedText, setExtractedText] = useState("");
  const [fileName, setFileName] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [showFullText, setShowFullText] = useState(false);
  const [error, setError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) {
      await processFile(file);
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      await processFile(file);
    }
  };

  const processFile = async (file: File) => {
    // Reset state
    setError("");
    setExtractedText("");
    setFileName("");

    // Validate file type
    if (file.type !== "application/pdf") {
      setError("Please upload a PDF file only.");
      return;
    }

    // Validate file size
    if (file.size > 5 * 1024 * 1024) {
      setError("File size must be less than 5MB.");
      return;
    }

    setIsProcessing(true);
    setFileName(file.name);

    try {
      const text = await extractPDFText(file);
      
      if (!text || text.trim().length < 50) {
        setError("Could not extract enough text from the PDF. Please ensure it's a text-based PDF (not scanned images).");
        setIsProcessing(false);
        return;
      }

      const cleanedText = cleanText(text);
      setExtractedText(cleanedText);
      onTextExtracted(cleanedText);
    } catch (error) {
      console.error("PDF extraction error:", error);
      setError("Failed to extract text from PDF. Please ensure it's a valid, text-based PDF file.");
    } finally {
      setIsProcessing(false);
    }
  };

  const cleanText = (text: string): string => {
    return text
      .replace(/\s+/g, " ")
      .replace(/\n\s*\n/g, "\n\n")
      .trim();
  };

  const handleGenerateQuiz = () => {
    const questions = generateMCQs(extractedText);
    onQuizGenerated(questions);
  };

  const displayText = showFullText ? extractedText : extractedText.slice(0, 500);
  const canGenerate = extractedText.length > 200;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">Upload Your PDF</CardTitle>
          <CardDescription>
            Upload a text-based PDF to generate an interactive quiz automatically
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div
            className={`border-2 border-dashed rounded-xl p-12 text-center transition-colors ${
              isDragging
                ? "border-blue-500 bg-blue-50"
                : "border-gray-300 hover:border-gray-400"
            }`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf"
              onChange={handleFileSelect}
              className="hidden"
            />
            <Upload className="w-12 h-12 mx-auto mb-4 text-gray-400" />
            <p className="text-lg font-medium text-gray-700 mb-2">
              Drag and drop your PDF here
            </p>
            <p className="text-sm text-gray-500 mb-4">or click to browse files</p>
            <Button
              onClick={() => fileInputRef.current?.click()}
              variant="outline"
              disabled={isProcessing}
            >
              {isProcessing ? "Processing..." : "Select PDF File"}
            </Button>
            <p className="text-xs text-gray-400 mt-4">Maximum file size: 5MB</p>
          </div>

          {error && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-red-800">Error</p>
                <p className="text-sm text-red-700">{error}</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {extractedText && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Extracted Content
            </CardTitle>
            <CardDescription>
              File: {fileName} • {extractedText.length} characters
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
              <p className="text-gray-700 leading-relaxed">
                {displayText}
                {extractedText.length > 500 && !showFullText && "..."}
              </p>
              {extractedText.length > 500 && (
                <button
                  onClick={() => setShowFullText(!showFullText)}
                  className="text-blue-600 text-sm mt-2 flex items-center gap-1 hover:underline"
                >
                  {showFullText ? (
                    <>
                      Show less <ChevronUp className="w-4 h-4" />
                    </>
                  ) : (
                    <>
                      Show more <ChevronDown className="w-4 h-4" />
                    </>
                  )}
                </button>
              )}
            </div>
            <Button
              onClick={handleGenerateQuiz}
              disabled={!canGenerate || isProcessing}
              className="w-full"
              size="lg"
            >
              <Sparkles className="w-4 h-4 mr-2" />
              Generate Quiz
            </Button>
            {!canGenerate && (
              <p className="text-sm text-gray-500 text-center">
                Need at least 200 characters of text to generate questions
              </p>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}