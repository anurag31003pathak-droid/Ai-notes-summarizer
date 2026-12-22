import { GoogleGenerativeAI } from '@google/generative-ai';
import { detectChapters } from './documentService.js';

const STOP_WORDS = new Set([
  'the', 'is', 'in', 'at', 'of', 'on', 'and', 'a', 'an', 'to', 'for', 'with',
  'by', 'as', 'from', 'that', 'this', 'these', 'those', 'it', 'its', 'are',
  'was', 'were', 'be', 'been', 'being', 'have', 'has', 'had', 'do', 'does',
  'did', 'will', 'would', 'could', 'should', 'can', 'may', 'might', 'must',
  'or', 'but', 'if', 'then', 'else', 'when', 'where', 'why', 'how', 'which',
  'who', 'whom', 'what', 'also', 'such', 'into', 'than', 'more', 'most',
  'other', 'some', 'many', 'much', 'very', 'only', 'over', 'under', 'between',
  'through', 'during', 'before', 'after', 'above', 'below', 'each', 'all',
  'both', 'few', 'no', 'not', 'nor', 'so', 'too', 'own', 'same', 'about',
  'using', 'used', 'use', 'one', 'two', 'three', 'example', 'however', 'therefore',
]);

export const isGeminiConfigured = () => {
  const key = process.env.GEMINI_API_KEY?.trim();
  return Boolean(key && key.length > 10 && !key.includes('your_gemini_api_key'));
};

export const getAiMode = () => (isGeminiConfigured() ? 'gemini' : 'demo');

const getGeminiModel = () => {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY.trim());
  const modelName = process.env.GEMINI_MODEL?.trim() || 'gemini-2.0-flash';
  return genAI.getGenerativeModel({ model: modelName });
};

const parseJsonFromGemini = (rawText) => {
  const cleaned = rawText
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();
  return JSON.parse(cleaned);
};

// -------------------- LOCAL DEMO NLP / EXTRACTIVE ENGINE --------------------

const splitSentences = (text) => {
  return text
    .replace(/\n+/g, '. ')
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.replace(/\s+/g, ' ').trim())
    .filter((s) => s.length > 25 && /[a-zA-Z]{3,}/.test(s));
};

const computeWordFrequencies = (text) => {
  const words = text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 3 && !STOP_WORDS.has(w));

  const freq = {};
  for (const w of words) {
    freq[w] = (freq[w] || 0) + 1;
  }
  return freq;
};

const scoreSentences = (sentences, freq) => {
  return sentences.map((sentence, index) => {
    const words = sentence
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 3 && !STOP_WORDS.has(w));

    let score = 0;
    for (const w of words) {
      score += freq[w] || 0;
    }
    const normalized = words.length > 0 ? score / Math.sqrt(words.length) : 0;
    const positionBoost = index < 2 ? 1.25 : 1;
    const definitionBoost = /\b(is defined as|refers to|means|is a|is the process of|consists of)\b/i.test(sentence)
      ? 1.3
      : 1;
    return {
      sentence,
      index,
      score: normalized * positionBoost * definitionBoost,
    };
  });
};

const extractKeywordsLocal = (text, count = 10) => {
  const freq = computeWordFrequencies(text);
  const capitalizedMatches = text.match(/\b[A-Z][a-zA-Z]{2,}(?:\s+[A-Z][a-zA-Z]{2,})?\b/g) || [];
  const capBoost = {};
  for (const phrase of capitalizedMatches) {
    const lower = phrase.toLowerCase();
    if (!STOP_WORDS.has(lower)) {
      capBoost[phrase] = (capBoost[phrase] || 0) + 2;
    }
  }

  const combined = new Map();
  for (const [word, score] of Object.entries(freq)) {
    const formatted = word.charAt(0).toUpperCase() + word.slice(1);
    combined.set(formatted, (combined.get(formatted) || 0) + score);
  }
  for (const [phrase, score] of Object.entries(capBoost)) {
    if (phrase.length > 3) {
      combined.set(phrase, (combined.get(phrase) || 0) + score);
    }
  }

  return Array.from(combined.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, count)
    .map(([term]) => term);
};

const extractDefinitionsLocal = (sentences, keywords) => {
  const defs = [];
  const defRegex = /^([A-Z][^:.]{2,45}?)\s+(?:is defined as|refers to|means|is a|is an|is the)\s+(.+)$/i;

  for (const s of sentences) {
    const colonMatch = s.match(/^([A-Za-z0-9\s()-]{3,40}):\s+(.{15,})$/);
    if (colonMatch) {
      defs.push({ term: colonMatch[1].trim(), definition: colonMatch[2].trim() });
      continue;
    }
    const match = s.match(defRegex);
    if (match) {
      defs.push({ term: match[1].trim(), definition: s });
    }
    if (defs.length >= 5) break;
  }

  if (defs.length < 3) {
    for (const kw of keywords) {
      if (defs.some((d) => d.term.toLowerCase() === kw.toLowerCase())) continue;
      const matchingSentence = sentences.find((s) => s.toLowerCase().includes(kw.toLowerCase()));
      if (matchingSentence) {
        defs.push({ term: kw, definition: matchingSentence });
      }
      if (defs.length >= 4) break;
    }
  }

  return defs;
};

const buildDemoSummary = (text, { title = 'Study Notes', length = 'medium', includeChapters = true }) => {
  const sentences = splitSentences(text);
  const freq = computeWordFrequencies(text);
  const scored = scoreSentences(sentences, freq);

  const pointCount = length === 'short' ? 4 : length === 'detailed' ? 9 : 6;
  const topScored = [...scored]
    .sort((a, b) => b.score - a.score)
    .slice(0, Math.min(pointCount + 2, scored.length))
    .sort((a, b) => a.index - b.index);

  const keywords = extractKeywordsLocal(text, length === 'detailed' ? 12 : 8);
  const importantPoints = topScored.slice(0, pointCount).map((item) => item.sentence);
  const definitions = extractDefinitionsLocal(sentences, keywords);

  const introduction =
    sentences.slice(0, 2).join(' ') ||
    `These notes cover ${title}, highlighting the foundational principles and core concepts.`;

  const conclusion =
    sentences.length > 3
      ? sentences[sentences.length - 1]
      : `In summary, mastering ${keywords.slice(0, 3).join(', ')} provides a strong foundation for ${title}.`;

  const keyConcepts = keywords.slice(0, length === 'short' ? 3 : 5).map((kw) => {
    const context =
      sentences.find((s) => s.toLowerCase().includes(kw.toLowerCase())) ||
      `Core topic covered in ${title}.`;
    return {
      term: kw,
      description: context,
    };
  });

  const easyExplanation =
    `In simple terms, "${title}" focuses on ${keywords.slice(0, 4).join(', ')}. ` +
    (importantPoints[0] ? `The main idea to remember is: ${importantPoints[0]} ` : '') +
    (importantPoints[1] ? `Additionally, ${importantPoints[1]}` : '');

  let chapterSummaries = [];
  if (includeChapters) {
    const chapters = detectChapters(text);
    chapterSummaries = chapters.slice(0, 8).map((ch) => {
      const chSentences = splitSentences(ch.content);
      const chScored = scoreSentences(chSentences, freq)
        .sort((a, b) => b.score - a.score)
        .slice(0, 3)
        .sort((a, b) => a.index - b.index);
      return {
        chapterTitle: ch.title,
        summary: chScored.map((s) => s.sentence).join(' ') || ch.content.slice(0, 240),
        keyTakeaways: chScored.slice(0, 3).map((s) => s.sentence),
      };
    });
  }

  return {
    summaryTitle: `${title} — ${length.charAt(0).toUpperCase() + length.slice(1)} Summary`,
    summaryContent: {
      mainHeading: title,
      introduction,
      importantPoints,
      keyConcepts,
      importantDefinitions: definitions,
      conclusion,
      easyExplanation,
      chapterSummaries,
    },
    keyPoints: importantPoints,
    keywords,
    mode: 'demo',
    isDemoMode: true,
    engineNotice: 'Generated using Local Extractive Demo Engine (no Gemini API key configured).',
  };
};

// -------------------- PUBLIC AI SERVICE FUNCTIONS --------------------

export const generateSummary = async (
  text,
  { title = 'Study Notes', length = 'medium', includeChapters = true, simplify = true } = {}
) => {
  const truncated = text.slice(0, 28000);

  if (!isGeminiConfigured()) {
    return buildDemoSummary(truncated, { title, length, includeChapters });
  }

  try {
    const model = getGeminiModel();
    const lengthGuidance =
      length === 'short'
        ? 'Keep it very concise (3-4 important points, brief 2-sentence intro, 3 concepts).'
        : length === 'detailed'
        ? 'Make it comprehensive for exam preparation (8-10 important points, thorough intro, 5-6 concepts, 5 definitions).'
        : 'Keep it balanced for fast revision (5-6 important points, clear intro, 4-5 concepts, 4 definitions).';

    const prompt = `You are an expert academic tutor helping a college student revise study notes.
Analyze the following notes titled "${title}" and return ONLY valid JSON (no markdown fences) matching this exact schema:
{
  "summaryTitle": "string",
  "summaryContent": {
    "mainHeading": "string",
    "introduction": "string",
    "importantPoints": ["string"],
    "keyConcepts": [{"term": "string", "description": "string"}],
    "importantDefinitions": [{"term": "string", "definition": "string"}],
    "conclusion": "string",
    "easyExplanation": "string (explain in simple, student-friendly language${simplify ? ' with intuitive analogies' : ''})",
    "chapterSummaries": [{"chapterTitle": "string", "summary": "string", "keyTakeaways": ["string"]}]
  },
  "keyPoints": ["string"],
  "keywords": ["string"]
}

Guidelines:
- ${lengthGuidance}
- ${includeChapters ? 'Identify headings/sections in the notes and produce chapterSummaries; if no headings exist, organize into logical topic sections.' : 'Return an empty array for chapterSummaries.'}
- keywords should contain 8-12 essential exam terms.
- Be strictly faithful to the provided notes.

NOTES:
${truncated}`;

    const result = await model.generateContent(prompt);
    const parsed = parseJsonFromGemini(result.response.text());

    return {
      summaryTitle: parsed.summaryTitle || `${title} — Summary`,
      summaryContent: {
        mainHeading: parsed.summaryContent?.mainHeading || title,
        introduction: parsed.summaryContent?.introduction || '',
        importantPoints: parsed.summaryContent?.importantPoints || parsed.keyPoints || [],
        keyConcepts: parsed.summaryContent?.keyConcepts || [],
        importantDefinitions: parsed.summaryContent?.importantDefinitions || [],
        conclusion: parsed.summaryContent?.conclusion || '',
        easyExplanation: parsed.summaryContent?.easyExplanation || '',
        chapterSummaries: parsed.summaryContent?.chapterSummaries || [],
      },
      keyPoints: parsed.keyPoints || parsed.summaryContent?.importantPoints || [],
      keywords: parsed.keywords || [],
      mode: 'gemini',
      isDemoMode: false,
      engineNotice: 'Generated with Google Gemini AI.',
    };
  } catch (error) {
    console.warn(`[AI] Gemini summarize failed (${error.message}), falling back to Demo Mode.`);
    const fallback = buildDemoSummary(truncated, { title, length, includeChapters });
    fallback.engineNotice = `Gemini API unavailable (${error.message}); fell back to Local Extractive Demo Engine.`;
    return fallback;
  }
};

export const extractKeyPoints = async (text) => {
  const truncated = text.slice(0, 24000);
  if (!isGeminiConfigured()) {
    const sentences = splitSentences(truncated);
    const freq = computeWordFrequencies(truncated);
    const keyPoints = scoreSentences(sentences, freq)
      .sort((a, b) => b.score - a.score)
      .slice(0, 7)
      .sort((a, b) => a.index - b.index)
      .map((s) => s.sentence);
    return {
      keyPoints,
      mode: 'demo',
      isDemoMode: true,
      engineNotice: 'Extracted using Local Extractive Demo Engine.',
    };
  }

  try {
    const model = getGeminiModel();
    const prompt = `Extract the 6 to 8 most important exam-relevant points from these study notes. Return ONLY valid JSON: {"keyPoints": ["..."]}.\n\nNOTES:\n${truncated}`;
    const result = await model.generateContent(prompt);
    const parsed = parseJsonFromGemini(result.response.text());
    return {
      keyPoints: parsed.keyPoints || [],
      mode: 'gemini',
      isDemoMode: false,
      engineNotice: 'Extracted with Google Gemini AI.',
    };
  } catch (error) {
    const sentences = splitSentences(truncated);
    const freq = computeWordFrequencies(truncated);
    const keyPoints = scoreSentences(sentences, freq)
      .sort((a, b) => b.score - a.score)
      .slice(0, 7)
      .map((s) => s.sentence);
    return {
      keyPoints,
      mode: 'demo',
      isDemoMode: true,
      engineNotice: `Fallback Demo Mode (${error.message}).`,
    };
  }
};

export const extractKeywords = async (text) => {
  const truncated = text.slice(0, 24000);
  if (!isGeminiConfigured()) {
    return {
      keywords: extractKeywordsLocal(truncated, 12),
      mode: 'demo',
      isDemoMode: true,
      engineNotice: 'Extracted using Local Frequency Demo Engine.',
    };
  }

  try {
    const model = getGeminiModel();
    const prompt = `Extract 10 to 14 key terms, concepts, and technical keywords from these notes. Return ONLY valid JSON: {"keywords": ["..."]}.\n\nNOTES:\n${truncated}`;
    const result = await model.generateContent(prompt);
    const parsed = parseJsonFromGemini(result.response.text());
    return {
      keywords: parsed.keywords || [],
      mode: 'gemini',
      isDemoMode: false,
      engineNotice: 'Extracted with Google Gemini AI.',
    };
  } catch (error) {
    return {
      keywords: extractKeywordsLocal(truncated, 12),
      mode: 'demo',
      isDemoMode: true,
      engineNotice: `Fallback Demo Mode (${error.message}).`,
    };
  }
};

export const simplifyNotes = async (text) => {
  const truncated = text.slice(0, 24000);
  if (!isGeminiConfigured()) {
    const sentences = splitSentences(truncated);
    const freq = computeWordFrequencies(truncated);
    const keywords = extractKeywordsLocal(truncated, 5);
    const top = scoreSentences(sentences, freq)
      .sort((a, b) => b.score - a.score)
      .slice(0, 4)
      .sort((a, b) => a.index - b.index)
      .map((s) => s.sentence);

    return {
      simplifiedText:
        `Plain-Language Breakdown:\n\n` +
        `Core Idea: This material introduces ${keywords.join(', ')}.\n\n` +
        `Key Takeaways in Simple Terms:\n` +
        top.map((s, i) => `${i + 1}. ${s}`).join('\n'),
      mode: 'demo',
      isDemoMode: true,
      engineNotice: 'Simplified using Local Demo Engine.',
    };
  }

  try {
    const model = getGeminiModel();
    const prompt = `Rewrite these academic notes in clear, beginner-friendly language so a student can grasp every concept quickly. Keep accuracy high. Return ONLY valid JSON: {"simplifiedText": "..."}.\n\nNOTES:\n${truncated}`;
    const result = await model.generateContent(prompt);
    const parsed = parseJsonFromGemini(result.response.text());
    return {
      simplifiedText: parsed.simplifiedText || '',
      mode: 'gemini',
      isDemoMode: false,
      engineNotice: 'Simplified with Google Gemini AI.',
    };
  } catch (error) {
    const sentences = splitSentences(truncated).slice(0, 5);
    return {
      simplifiedText: sentences.join(' '),
      mode: 'demo',
      isDemoMode: true,
      engineNotice: `Fallback Demo Mode (${error.message}).`,
    };
  }
};

export const generateFlashcards = async (text, title = 'Study Notes', count = 8) => {
  const truncated = text.slice(0, 24000);

  const buildLocalFlashcards = () => {
    const sentences = splitSentences(truncated);
    const keywords = extractKeywordsLocal(truncated, count + 4);
    const definitions = extractDefinitionsLocal(sentences, keywords);
    const cards = [];

    for (const def of definitions) {
      cards.push({
        question: `What is ${def.term}?`,
        answer: def.definition,
      });
    }

    for (const kw of keywords) {
      if (cards.length >= count) break;
      if (cards.some((c) => c.question.toLowerCase().includes(kw.toLowerCase()))) continue;
      const match = sentences.find((s) => s.toLowerCase().includes(kw.toLowerCase()));
      if (match) {
        cards.push({
          question: `Explain the role or meaning of "${kw}" in ${title}.`,
          answer: match,
        });
      }
    }

    if (cards.length === 0 && sentences.length > 0) {
      cards.push({
        question: `What is the main focus of ${title}?`,
        answer: sentences[0],
      });
    }

    return {
      title: `${title} Flashcards`,
      cards: cards.slice(0, count),
      mode: 'demo',
      isDemoMode: true,
      engineNotice: 'Generated using Local Flashcard Demo Engine.',
    };
  };

  if (!isGeminiConfigured()) {
    return buildLocalFlashcards();
  }

  try {
    const model = getGeminiModel();
    const prompt = `Create ${count} high-yield revision flashcards (question and concise answer) from these notes titled "${title}". Return ONLY valid JSON: {"title": "string", "cards": [{"question": "string", "answer": "string"}]}.\n\nNOTES:\n${truncated}`;
    const result = await model.generateContent(prompt);
    const parsed = parseJsonFromGemini(result.response.text());
    return {
      title: parsed.title || `${title} Flashcards`,
      cards: (parsed.cards || []).slice(0, count),
      mode: 'gemini',
      isDemoMode: false,
      engineNotice: 'Generated with Google Gemini AI.',
    };
  } catch (error) {
    const fallback = buildLocalFlashcards();
    fallback.engineNotice = `Fallback Demo Mode (${error.message}).`;
    return fallback;
  }
};

export const generateQuiz = async (text, title = 'Study Notes', mcqCount = 5) => {
  const truncated = text.slice(0, 24000);

  const buildLocalQuiz = () => {
    const sentences = splitSentences(truncated);
    const keywords = extractKeywordsLocal(truncated, 12);
    const mcqs = [];

    for (let i = 0; i < keywords.length && mcqs.length < mcqCount; i++) {
      const target = keywords[i];
      const match = sentences.find(
        (s) => s.toLowerCase().includes(target.toLowerCase()) && s.length > 35
      );
      if (!match) continue;

      const masked = match.replace(new RegExp(`\\b${target.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i'), '________');
      if (masked === match) continue;

      const distractors = keywords
        .filter((k) => k.toLowerCase() !== target.toLowerCase())
        .slice(0, 3);
      while (distractors.length < 3) {
        distractors.push(`Concept ${distractors.length + 1}`);
      }

      const options = [target, ...distractors].sort((a, b) => a.localeCompare(b));
      mcqs.push({
        question: `Fill in the blank based on your notes: "${masked}"`,
        options,
        correctAnswer: target,
        explanation: `From your notes: ${match}`,
      });
    }

    if (mcqs.length === 0 && sentences.length > 0) {
      const ans = keywords[0] || 'Core Concept';
      mcqs.push({
        question: `Which key concept is emphasized in "${title}"?`,
        options: [ans, 'Unrelated Topic A', 'Unrelated Topic B', 'Unrelated Topic C'],
        correctAnswer: ans,
        explanation: sentences[0],
      });
    }

    const shortAnswers = sentences.slice(0, 3).map((s, idx) => ({
      question: `Briefly explain concept #${idx + 1} covered in ${title} (${keywords[idx] || 'Main Idea'}).`,
      sampleAnswer: s,
    }));

    return {
      title: `${title} Practice Quiz`,
      questions: mcqs,
      shortAnswers,
      mode: 'demo',
      isDemoMode: true,
      engineNotice: 'Generated using Local Quiz Demo Engine.',
    };
  };

  if (!isGeminiConfigured()) {
    return buildLocalQuiz();
  }

  try {
    const model = getGeminiModel();
    const prompt = `Create a practice quiz from these study notes titled "${title}". Include ${mcqCount} multiple-choice questions (with 4 options, exact correctAnswer matching one option, and brief explanation) plus 3 short-answer exam questions with sampleAnswer. Return ONLY valid JSON:
{
  "title": "string",
  "questions": [{"question": "string", "options": ["A", "B", "C", "D"], "correctAnswer": "string", "explanation": "string"}],
  "shortAnswers": [{"question": "string", "sampleAnswer": "string"}]
}

NOTES:
${truncated}`;
    const result = await model.generateContent(prompt);
    const parsed = parseJsonFromGemini(result.response.text());
    return {
      title: parsed.title || `${title} Practice Quiz`,
      questions: parsed.questions || [],
      shortAnswers: parsed.shortAnswers || [],
      mode: 'gemini',
      isDemoMode: false,
      engineNotice: 'Generated with Google Gemini AI.',
    };
  } catch (error) {
    const fallback = buildLocalQuiz();
    fallback.engineNotice = `Fallback Demo Mode (${error.message}).`;
    return fallback;
  }
};

export const askStudyAssistant = async (noteText, question, noteTitle = 'Study Notes', history = []) => {
  const truncated = (noteText || '').slice(0, 26000);

  const buildLocalAnswer = () => {
    const sentences = splitSentences(truncated);
    const qWords = question
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 2 && !STOP_WORDS.has(w));

    const ranked = sentences
      .map((s) => {
        const lower = s.toLowerCase();
        const hits = qWords.reduce((acc, w) => acc + (lower.includes(w) ? 1 : 0), 0);
        return { sentence: s, hits };
      })
      .filter((r) => r.hits > 0)
      .sort((a, b) => b.hits - a.hits)
      .slice(0, 3);

    if (ranked.length === 0) {
      const preview = sentences.slice(0, 2).join(' ');
      return {
        answer:
          `[Demo Mode] I couldn't find an exact keyword match for "${question}" inside "${noteTitle}". ` +
          `Here is the most relevant context from the beginning of your notes: ${preview || 'Please check that your notes contain details on this topic.'}`,
        mode: 'demo',
        isDemoMode: true,
        engineNotice: 'Answered using Local Keyword Retrieval Demo Engine.',
      };
    }

    return {
      answer:
        `Based on "${noteTitle}", here is what your notes state:\n\n` +
        ranked.map((r) => `• ${r.sentence}`).join('\n'),
      mode: 'demo',
      isDemoMode: true,
      engineNotice: 'Answered using Local Keyword Retrieval Demo Engine.',
    };
  };

  if (!isGeminiConfigured()) {
    return buildLocalAnswer();
  }

  try {
    const model = getGeminiModel();
    const recentHistory = history
      .slice(-4)
      .map((m) => `${m.role === 'user' ? 'Student' : 'Tutor'}: ${m.content}`)
      .join('\n');

    const prompt = `You are a helpful AI Study Assistant. Answer the student's question clearly, accurately, and concisely using the provided study notes titled "${noteTitle}". If the answer is not covered in the notes, explicitly say so and give a brief helpful note.

${recentHistory ? `Recent conversation:\n${recentHistory}\n` : ''}
Student Question: ${question}

STUDY NOTES:
${truncated}`;

    const result = await model.generateContent(prompt);
    return {
      answer: result.response.text().trim(),
      mode: 'gemini',
      isDemoMode: false,
      engineNotice: 'Answered with Google Gemini AI.',
    };
  } catch (error) {
    const fallback = buildLocalAnswer();
    fallback.engineNotice = `Fallback Demo Mode (${error.message}).`;
    return fallback;
  }
};
