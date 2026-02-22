import type { Question } from "../App";

// Expanded list of academic/scientific distractors for harder questions
const academicDistractors = [
  "systematic", "variable", "constant", "theoretical", "practical",
  "internal", "external", "global", "local", "primary", "secondary",
  "significant", "negligible", "dynamic", "static", "potential", "kinetic",
  "synthetic", "organic", "artificial", "natural", "complex", "simple",
  "horizontal", "vertical", "parallel", "perpendicular", "adjacent", "opposite",
  "positive", "negative", "neutral", "inverse", "direct", "proportional",
  "temporary", "permanent", "intermittent", "continuous", "sporadic", "frequent",
  "active", "passive", "reactive", "stable", "unstable", "volatile",
  "microscopic", "macroscopic", "molecular", "atomic", "cellular", "tissue",
  "solar", "lunar", "terrestrial", "aquatic", "aerial", "subterranean",
  "ancient", "modern", "prehistoric", "contemporary", "future", "past",
  "biological", "chemical", "physical", "geological", "astronomical", "ecological",
  "upper", "lower", "inner", "outer", "central", "peripheral", "medial", "lateral",
  "anterior", "posterior", "dorsal", "ventral", "proximal", "distal",
  "skeletal", "muscular", "nervous", "circulatory", "respiratory", "digestive",
  "solid", "liquid", "gas", "plasma", "fluid", "matter", "energy",
  "velocity", "acceleration", "momentum", "force", "gravity", "friction",
  "acidic", "alkaline", "neutral", "basic", "corrosive", "inert",
];

const stopWords = new Set([
  "the", "a", "an", "and", "or", "but", "in", "on", "at", "to", "for",
  "of", "with", "by", "from", "as", "is", "was", "are", "were", "been",
  "be", "have", "has", "had", "do", "does", "did", "will", "would", "could",
  "should", "may", "might", "must", "can", "this", "that", "these", "those",
  "it", "its", "they", "them", "their", "there", "here", "what", "which",
  "who", "whom", "when", "where", "why", "how", "all", "each", "every",
  "both", "few", "more", "most", "other", "some", "such", "no", "not",
  "only", "own", "same", "so", "than", "too", "very", "just", "also",
  "now", "then", "once", "about", "into", "through", "during", "before",
  "after", "above", "below", "between", "under", "again", "further",
]);

function splitIntoSentences(text: string): string[] {
  return text
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 20);
}

function extractKeyTerms(sentence: string): string[] {
  const words = sentence
    .replace(/[^a-zA-Z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter((word) => {
      const lower = word.toLowerCase();
      return word.length > 3 && !stopWords.has(lower);
    });

  const uniqueWords = [...new Set(words)];
  const originalWords = sentence.split(/\s+/);
  const terms: string[] = [];

  for (const word of uniqueWords) {
    const originalMatch = originalWords.find(
      (ow) => ow.toLowerCase() === word.toLowerCase()
    );
    if (originalMatch) {
      const cleaned = originalMatch.replace(/[^a-zA-Z0-9-]/g, "");
      if (cleaned.length > 3) {
        terms.push(cleaned);
      }
    }
  }

  return terms.sort((a, b) => b.length - a.length).slice(0, 5);
}

// Extract ALL terms from the entire text for a rich distractor pool
function buildGlobalTermPool(sentences: string[]): string[] {
  const pool = new Map<string, number>(); // word -> frequency

  for (const sentence of sentences) {
    const words = sentence
      .replace(/[^a-zA-Z0-9\s-]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length > 3 && !stopWords.has(w.toLowerCase()));

    for (const word of words) {
      const normalized = word.replace(/[^a-zA-Z0-9-]/g, "");
      if (normalized.length > 3) {
        pool.set(normalized, (pool.get(normalized) || 0) + 1);
      }
    }
  }

  // Convert to array and sort by frequency (common words are often key concepts)
  return Array.from(pool.entries())
    .sort((a, b) => b[1] - a[1])
    .map((entry) => entry[0]);
}

function generateDistractors(
  correctAnswer: string,
  globalTerms: string[],
  currentSentenceTerms: string[]
): string[] {
  const distractors: string[] = [];
  const usedTerms = new Set([correctAnswer.toLowerCase()]);
  
  // Determine if the correct answer is capitalized (likely a proper noun)
  const isCapitalized = /^[A-Z]/.test(correctAnswer);
  
  // Filter global terms based on characteristics of the correct answer
  let candidatePool = globalTerms.filter((term) => {
    const lowerTerm = term.toLowerCase();
    
    // Skip if already used
    if (usedTerms.has(lowerTerm)) return false;
    
    // Skip if it's in the current sentence (too obvious)
    if (currentSentenceTerms.some(t => t.toLowerCase() === lowerTerm)) return false;
    
    // Match capitalization (Proper nouns should mix with proper nouns)
    const termIsCapitalized = /^[A-Z]/.test(term);
    if (isCapitalized !== termIsCapitalized) return false;
    
    // Match length roughly (within 50%)
    const lenDiff = Math.abs(term.length - correctAnswer.length);
    if (lenDiff > correctAnswer.length * 0.5) return false;
    
    return true;
  });

  // If we don't have enough contextual distractors, use academic ones
  if (candidatePool.length < 3) {
    const academicPool = academicDistractors.filter((d) => !usedTerms.has(d.toLowerCase()));
    // Shuffle academic pool
    for (let i = academicPool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [academicPool[i], academicPool[j]] = [academicPool[j], academicPool[i]];
    }
    candidatePool = [...candidatePool, ...academicPool];
  }

  // Pick 3 distractors
  for (const term of candidatePool) {
    if (distractors.length >= 3) break;
    if (!usedTerms.has(term.toLowerCase())) {
      distractors.push(term);
      usedTerms.add(term.toLowerCase());
    }
  }

  // Fallback if still not enough (should rarely happen)
  while (distractors.length < 3) {
    const randomWord = globalTerms[Math.floor(Math.random() * globalTerms.length)];
    if (randomWord && !usedTerms.has(randomWord.toLowerCase())) {
      distractors.push(randomWord);
      usedTerms.add(randomWord.toLowerCase());
    } else {
      // Absolute fallback
      distractors.push(`Option_${distractors.length + 1}`);
    }
  }

  return distractors;
}

export function generateMCQs(text: string): Question[] {
  const sentences = splitIntoSentences(text);
  
  const suitableSentences = sentences.filter((sentence) => {
    const wordCount = sentence.split(/\s+/).length;
    const hasQuestionMark = sentence.includes("?");
    const hasPronouns = /\b(you|your|we|us|our|I|my)\b/i.test(sentence);
    
    return wordCount >= 8 && wordCount <= 50 && !hasQuestionMark && !hasPronouns;
  });
  
  // Build a rich pool of terms from the ENTIRE text
  const globalTermPool = buildGlobalTermPool(sentences);
  
  const maxQuestions = Math.min(
    100,
    Math.max(10, Math.floor(suitableSentences.length / 2))
  );
  
  const questions: Question[] = [];
  const usedSentences = new Set<string>();
  let questionId = 0;
  
  for (let i = 0; i < suitableSentences.length && questions.length < maxQuestions; i++) {
    const sentence = suitableSentences[i];
    
    if (usedSentences.has(sentence)) continue;
    
    const keyTerms = extractKeyTerms(sentence);
    if (keyTerms.length === 0) continue;
    
    // Try to find a good term to blank out
    for (const correctAnswer of keyTerms) {
      if (questions.length >= maxQuestions) break;
      
      // Generate distractors using the global pool
      const distractors = generateDistractors(correctAnswer, globalTermPool, keyTerms);
      
      // Create fill-in-the-blank question
      const blankedSentence = sentence.replace(
        new RegExp(`\\b${correctAnswer}\\b`, "i"),
        "_____"
      );
      
      // Shuffle options
      const options = [correctAnswer, ...distractors];
      const shuffledOptions = shuffleArray([...options]);
      const correctIndex = shuffledOptions.indexOf(correctAnswer);
      
      questions.push({
        id: questionId++,
        question: `Fill in the blank: ${blankedSentence}`,
        options: shuffledOptions,
        correctAnswer: correctIndex,
      });
      
      usedSentences.add(sentence);
      break;
    }
  }
  
  return questions;
}

function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}