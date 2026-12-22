import { createRequire } from 'module';
import mammoth from 'mammoth';

const require = createRequire(import.meta.url);
const pdfParse = require('pdf-parse/lib/pdf-parse.js');

export const ALLOWED_EXTENSIONS = ['.pdf', '.docx', '.txt'];
export const ALLOWED_MIME_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain',
];

/**
 * Normalize whitespace while preserving paragraph and heading boundaries.
 */
export const cleanExtractedText = (rawText = '') => {
  return rawText
    .replace(/\r\n/g, '\n')
    .replace(/\t/g, ' ')
    .replace(/[ ]{2,}/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
};

export const countWords = (text = '') => {
  const cleaned = text.trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).length;
};

/**
 * Extract plain text from uploaded PDF, DOCX, or TXT file buffer.
 */
export const extractTextFromFile = async (file) => {
  if (!file || !file.buffer) {
    throw new Error('No file buffer provided.');
  }

  const originalName = file.originalname || 'document.txt';
  const ext = originalName.toLowerCase().slice(originalName.lastIndexOf('.'));

  let extractedText = '';
  let fileType = 'txt';

  if (ext === '.pdf' || file.mimetype === 'application/pdf') {
    fileType = 'pdf';
    const data = await pdfParse(file.buffer);
    extractedText = data?.text || '';
  } else if (
    ext === '.docx' ||
    file.mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ) {
    fileType = 'docx';
    const result = await mammoth.extractRawText({ buffer: file.buffer });
    extractedText = result?.value || '';
  } else if (ext === '.txt' || file.mimetype === 'text/plain') {
    fileType = 'txt';
    extractedText = file.buffer.toString('utf-8');
  } else {
    throw new Error('Unsupported file format. Please upload PDF, DOCX, or TXT.');
  }

  const cleaned = cleanExtractedText(extractedText);
  if (!cleaned || cleaned.length < 20) {
    throw new Error(
      'Could not extract sufficient readable text from this file. If it is a scanned image PDF, please paste the text directly.'
    );
  }

  return {
    text: cleaned,
    fileType,
    fileName: originalName,
    fileSize: file.size || file.buffer.length,
    wordCount: countWords(cleaned),
  };
};

/**
 * Split a document into logical chapters/sections when headings are detected.
 */
export const detectChapters = (text = '') => {
  const lines = text.split('\n');
  const numberedHeadingRegex =
    /^(?:chapter\s+\d+|unit\s+\d+|module\s+\d+|section\s+\d+|\d+\.\s+[A-Z]|#{1,3}\s+)/i;
  const allCapsHeadingRegex = /^[A-Z][A-Z0-9\s:&,-]{4,60}$/;

  const chapters = [];
  let currentTitle = 'Introduction & Overview';
  let currentLines = [];

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      currentLines.push('');
      continue;
    }

    const isShortHeading =
      line.length <= 85 &&
      !line.endsWith('.') &&
      (numberedHeadingRegex.test(line) || allCapsHeadingRegex.test(line));
    if (isShortHeading) {
      const body = currentLines.join('\n').trim();
      if (body.length > 40) {
        chapters.push({
          title: currentTitle.replace(/^#{1,3}\s*/, ''),
          content: body,
        });
      }
      currentTitle = line.replace(/^#{1,3}\s*/, '');
      currentLines = [];
    } else {
      currentLines.push(line);
    }
  }

  const remaining = currentLines.join('\n').trim();
  if (remaining.length > 40) {
    chapters.push({
      title: currentTitle.replace(/^#{1,3}\s*/, ''),
      content: remaining,
    });
  }

  if (chapters.length === 0 && text.trim()) {
    return [{ title: 'Complete Notes', content: text.trim() }];
  }

  return chapters;
};
