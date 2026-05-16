import { Request, Response } from "express";

/* =================================
   STOP WORDS
================================= */

const STOP_WORDS: string[] = [
  "the","is","and","for","with","using",
  "based","system","model","analysis",
  "platform","framework","approach"
];

/* =================================
   PHRASE NORMALIZATION
================================= */

function phraseNormalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/artificial intelligence/g, "artificialintelligence")
    .replace(/machine learning/g, "machinelearning")
    .replace(/deep learning/g, "deeplearning")
    .replace(/neural network/g, "neuralnetwork")
    .replace(/internet of things/g, "internetofthings");
}

/* =================================
   SYNONYMS
================================= */

const SYNONYMS: Record<string, string> = {
  ai: "artificialintelligence",
  ml: "machinelearning",
  dl: "deeplearning",
  nn: "neuralnetwork",
  iot: "internetofthings",
  contamination: "pollution",
  detection: "detect",
  monitoring: "monitor",
  systems: "system",
  models: "model"
};

/* =================================
   NORMALIZE + STEM
================================= */

function normalize(text: string): string {
  return phraseNormalize(text)
    .replace(/[^\w\s]/g, "")
    .trim();
}

function stem(word: string): string {
  if (word.endsWith("ing")) return word.slice(0, -3);
  if (word.endsWith("ed")) return word.slice(0, -2);
  if (word.endsWith("s") && word.length > 3) return word.slice(0, -1);
  return word;
}

function tokenize(text: string): string[] {
  return normalize(text)
    .split(/\s+/)
    .map(w => stem(w))
    .map(w => SYNONYMS[w] || w)
    .filter(w => w.length > 2 && !STOP_WORDS.includes(w));
}

/* =================================
   BIGRAMS
================================= */

function generateBigrams(tokens: string[]): string[] {
  const bigrams: string[] = [];
  for (let i = 0; i < tokens.length - 1; i++) {
    bigrams.push(tokens[i] + "_" + tokens[i + 1]);
  }
  return bigrams;
}

/* =================================
   TF-IDF
================================= */

function buildVocabulary(docs: string[][]): string[] {
  const vocab = new Set<string>();
  docs.forEach(doc => doc.forEach(word => vocab.add(word)));
  return Array.from(vocab);
}

function computeIDF(docs: string[][], vocab: string[]): Map<string, number> {
  const idf = new Map<string, number>();
  const totalDocs = docs.length;

  vocab.forEach(term => {
    let count = 0;
    docs.forEach(doc => {
      if (doc.includes(term)) count++;
    });
    idf.set(term, Math.log((totalDocs + 1)/(count + 1)) + 1);
  });

  return idf;
}

function computeTFIDFVector(
  tokens: string[],
  vocab: string[],
  idf: Map<string, number>
): number[] {

  const tf = new Map<string, number>();
  tokens.forEach(word => {
    tf.set(word, (tf.get(word) || 0) + 1);
  });

  return vocab.map(term => (tf.get(term) || 0) * (idf.get(term) || 0));
}

function cosineSimilarity(a: number[], b: number[]): number {
  let dot = 0, magA = 0, magB = 0;

  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    magA += a[i] * a[i];
    magB += b[i] * b[i];
  }

  if (magA === 0 || magB === 0) return 0;

  return dot / (Math.sqrt(magA) * Math.sqrt(magB));
}

/* =================================
   JACCARD
================================= */

function jaccard(a: string[], b: string[]): number {
  const setA = new Set(a);
  const setB = new Set(b);

  const intersection = new Set([...setA].filter(x => setB.has(x)));
  const union = new Set([...setA, ...setB]);

  if (union.size === 0) return 0;

  return intersection.size / union.size;
}

/* =================================
   CONTROLLER
================================= */

export const checkSimilarity = async (req: Request, res: Response) => {
  try {
    const { newTitle, existingTitles } = req.body;

    if (!newTitle || !Array.isArray(existingTitles)) {
      return res.status(400).json({ message: "Invalid input data" });
    }

    if (existingTitles.length === 0) {
      return res.status(200).json({
        similarity: 0,
        maxSimilarity: 0,
        status: "ACCEPTED"
      });
    }

    const newTokens = tokenize(newTitle);
    const existingTokens = existingTitles.map(t => tokenize(t));

    const allDocs = [newTokens, ...existingTokens];
    const vocab = buildVocabulary(allDocs);
    const idf = computeIDF(allDocs, vocab);
    const newVector = computeTFIDFVector(newTokens, vocab, idf);

    let highest = 0;

    existingTokens.forEach((docTokens, index) => {

      const vec = computeTFIDFVector(docTokens, vocab, idf);

      const cosine = cosineSimilarity(newVector, vec);
      const bigramScore = jaccard(
        generateBigrams(newTokens),
        generateBigrams(docTokens)
      );

      const finalScore = cosine * 0.7 + bigramScore * 0.3;

      if (finalScore > highest) highest = finalScore;
    });

    const percentage = parseFloat((highest * 100).toFixed(2));

    return res.status(200).json({
      similarity: percentage,
      maxSimilarity: highest,
      status: percentage >= 60 ? "FLAGGED" : "ACCEPTED"
    });

  } catch (error) {
    console.error("Similarity Error:", error);
    return res.status(500).json({
      message: "Internal Server Error"
    });
  }
};
