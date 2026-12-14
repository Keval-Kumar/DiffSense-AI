export function downloadTextFile(filename, content, mimeType = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export async function copyToClipboard(text) {
  if (navigator?.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return true;
  }
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand('copy');
  document.body.removeChild(textarea);
  return true;
}

export function generateDocumentReport(result, meta = {}) {
  const { stats, rows, summaryText, entityChanges } = result;
  const timestamp = new Date().toISOString();
  const lines = [
    '============================================================',
    'DIFFSENSE AI - DOCUMENT COMPARISON REPORT',
    '============================================================',
    `Generated: ${timestamp}`,
    `Original Source: ${meta.originalName || 'Pasted Text'}`,
    `Updated Source:  ${meta.updatedName || 'Pasted Text'}`,
    '',
    'SUMMARY',
    '-------',
    summaryText,
    `Original Words:   ${stats.originalWords}`,
    `Updated Words:    ${stats.updatedWords}`,
    `Additions:        ${stats.additions}`,
    `Removals:         ${stats.removals}`,
    `Modifications:    ${stats.modifications}`,
    `Unchanged:        ${stats.unchanged}`,
    `Exact Similarity: ${stats.similarity}%`,
    '',
  ];

  if (
    entityChanges &&
    (entityChanges.dates.removed.length ||
      entityChanges.dates.added.length ||
      entityChanges.numbers.removed.length ||
      entityChanges.numbers.added.length)
  ) {
    lines.push('EXTRACTED ENTITY & VALUE CHANGES', '--------------------------------');
    if (entityChanges.dates.removed.length || entityChanges.dates.added.length) {
      lines.push(
        `Dates Removed: ${entityChanges.dates.removed.join(', ') || 'None'}`,
        `Dates Added:   ${entityChanges.dates.added.join(', ') || 'None'}`
      );
    }
    if (entityChanges.numbers.removed.length || entityChanges.numbers.added.length) {
      lines.push(
        `Numbers Removed: ${entityChanges.numbers.removed.join(', ') || 'None'}`,
        `Numbers Added:   ${entityChanges.numbers.added.join(', ') || 'None'}`
      );
    }
    lines.push('');
  }

  lines.push('DETAILED DIFFERENCES', '--------------------');
  rows.forEach((row, idx) => {
    if (row.type === 'unchanged') return;
    lines.push(`[#${idx + 1} ${row.type.toUpperCase()}]`);
    if (row.originalText) lines.push(`  - Original: ${row.originalText}`);
    if (row.updatedText) lines.push(`  + Updated:  ${row.updatedText}`);
    lines.push('');
  });

  return lines.join('\n');
}

export function generateCodeReport(result, meta = {}) {
  const { stats, explanation, unifiedDiff } = result;
  const timestamp = new Date().toISOString();
  return [
    '============================================================',
    'DIFFSENSE AI - CODE COMPARISON REPORT',
    '============================================================',
    `Generated: ${timestamp}`,
    `Language:  ${meta.language || 'Unknown'}`,
    '',
    'SUMMARY',
    '-------',
    explanation,
    `Original Lines:   ${stats.originalLines}`,
    `Updated Lines:    ${stats.updatedLines}`,
    `Added Lines:      ${stats.addedLines}`,
    `Removed Lines:    ${stats.removedLines}`,
    `Modified Lines:   ${stats.modifiedLines}`,
    `Unchanged Lines:  ${stats.unchangedLines}`,
    `Text Similarity:  ${stats.similarity}%`,
    '',
    'UNIFIED DIFF',
    '------------',
    unifiedDiff,
  ].join('\n');
}
