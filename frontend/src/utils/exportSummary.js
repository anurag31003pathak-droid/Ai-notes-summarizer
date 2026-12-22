import { jsPDF } from 'jspdf';

export const formatSummaryAsText = (summary) => {
  if (!summary) return '';
  const sc = summary.summaryContent || {};
  const lines = [];

  lines.push(summary.summaryTitle || sc.mainHeading || 'AI Summary');
  lines.push('='.repeat(60));
  lines.push(`Generated Mode: ${summary.mode === 'gemini' ? 'Google Gemini AI' : 'Demo Mode (Local Extractive Engine)'}`);
  lines.push(`Length: ${(summary.length || 'medium').toUpperCase()}`);
  lines.push('');

  if (sc.mainHeading) {
    lines.push(`MAIN HEADING: ${sc.mainHeading}`);
    lines.push('');
  }
  if (sc.introduction) {
    lines.push('SHORT INTRODUCTION');
    lines.push(sc.introduction);
    lines.push('');
  }
  const points = sc.importantPoints?.length ? sc.importantPoints : summary.keyPoints || [];
  if (points.length) {
    lines.push('IMPORTANT POINTS');
    points.forEach((p, idx) => lines.push(`${idx + 1}. ${p}`));
    lines.push('');
  }
  if (sc.keyConcepts?.length) {
    lines.push('KEY CONCEPTS');
    sc.keyConcepts.forEach((c) => lines.push(`- ${c.term}: ${c.description}`));
    lines.push('');
  }
  if (sc.importantDefinitions?.length) {
    lines.push('IMPORTANT DEFINITIONS');
    sc.importantDefinitions.forEach((d) => lines.push(`- ${d.term}: ${d.definition}`));
    lines.push('');
  }
  if (sc.easyExplanation) {
    lines.push('EASY-TO-UNDERSTAND EXPLANATION');
    lines.push(sc.easyExplanation);
    lines.push('');
  }
  if (sc.chapterSummaries?.length) {
    lines.push('CHAPTER-WISE SUMMARY');
    sc.chapterSummaries.forEach((ch, idx) => {
      lines.push(`Chapter ${idx + 1}: ${ch.chapterTitle}`);
      lines.push(ch.summary);
      (ch.keyTakeaways || []).forEach((t) => lines.push(`  * ${t}`));
      lines.push('');
    });
  }
  if (summary.keywords?.length) {
    lines.push(`KEYWORDS: ${summary.keywords.join(', ')}`);
    lines.push('');
  }
  if (sc.conclusion) {
    lines.push('CONCLUSION');
    lines.push(sc.conclusion);
  }

  return lines.join('\n');
};

export const downloadSummaryAsTxt = (summary) => {
  const text = formatSummaryAsText(summary);
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const safeName = (summary.summaryTitle || 'summary').replace(/[^a-z0-9-_]+/gi, '_').toLowerCase();
  a.href = url;
  a.download = `${safeName}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

export const downloadSummaryAsPdf = (summary) => {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const margin = 48;
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const maxWidth = pageWidth - margin * 2;
  let y = margin;

  const ensureSpace = (heightNeeded = 24) => {
    if (y + heightNeeded > pageHeight - margin) {
      doc.addPage();
      y = margin;
    }
  };

  const addHeading = (text, size = 14) => {
    ensureSpace(30);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(size);
    doc.setTextColor(67, 56, 202);
    const wrapped = doc.splitTextToSize(text, maxWidth);
    doc.text(wrapped, margin, y);
    y += wrapped.length * (size + 4) + 4;
  };

  const addParagraph = (text, size = 10.5) => {
    if (!text) return;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(size);
    doc.setTextColor(30, 41, 59);
    const wrapped = doc.splitTextToSize(text, maxWidth);
    for (const line of wrapped) {
      ensureSpace(16);
      doc.text(line, margin, y);
      y += 15;
    }
    y += 6;
  };

  const sc = summary.summaryContent || {};
  addHeading(summary.summaryTitle || sc.mainHeading || 'AI Notes Summary', 18);
  addParagraph(
    `AI Notes Summarizer • ${summary.mode === 'gemini' ? 'Google Gemini AI' : 'Demo Mode'} • ${(
      summary.length || 'medium'
    ).toUpperCase()}`,
    9.5
  );

  if (sc.introduction) {
    addHeading('Introduction', 13);
    addParagraph(sc.introduction);
  }

  const points = sc.importantPoints?.length ? sc.importantPoints : summary.keyPoints || [];
  if (points.length) {
    addHeading('Important Points', 13);
    points.forEach((p, idx) => addParagraph(`${idx + 1}. ${p}`));
  }

  if (sc.keyConcepts?.length) {
    addHeading('Key Concepts', 13);
    sc.keyConcepts.forEach((c) => addParagraph(`• ${c.term}: ${c.description}`));
  }

  if (sc.importantDefinitions?.length) {
    addHeading('Important Definitions', 13);
    sc.importantDefinitions.forEach((d) => addParagraph(`• ${d.term}: ${d.definition}`));
  }

  if (sc.easyExplanation) {
    addHeading('Easy-to-Understand Explanation', 13);
    addParagraph(sc.easyExplanation);
  }

  if (sc.chapterSummaries?.length) {
    addHeading('Chapter-wise Summary', 13);
    sc.chapterSummaries.forEach((ch, idx) => {
      addParagraph(`${idx + 1}. ${ch.chapterTitle}: ${ch.summary}`);
    });
  }

  if (summary.keywords?.length) {
    addHeading('Important Keywords', 13);
    addParagraph(summary.keywords.join(' • '));
  }

  if (sc.conclusion) {
    addHeading('Conclusion', 13);
    addParagraph(sc.conclusion);
  }

  const safeName = (summary.summaryTitle || 'summary').replace(/[^a-z0-9-_]+/gi, '_').toLowerCase();
  doc.save(`${safeName}.pdf`);
};
