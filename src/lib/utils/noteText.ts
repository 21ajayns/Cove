/*
 * Note text is stored as plain text:
 *   `like this`      marks inline code
 *   ```fenced```     marks a code block (the fences sit on their own lines)
 *   ## Title         a heading line
 *   Name :: value    a row: the name on the left, the text or command on the right
 * These helpers read and edit that format. They know nothing about the screen.
 */

export type Segment = { kind: 'text'; text: string } | { kind: 'code'; text: string; raw: string };

export interface InlinePart {
  code: boolean;
  text: string;
}

const BLOCK = /```[^\S\n]*\n?([\s\S]*?)\n?```/g;
const INLINE = /`([^`\n]+)`/g;

/** Splits a note into plain text and fenced code blocks. */
export function splitBlocks(body: string): Segment[] {
  const out: Segment[] = [];
  let last = 0;
  for (const match of body.matchAll(BLOCK)) {
    const start = match.index;
    if (start > last) out.push({ kind: 'text', text: body.slice(last, start) });
    out.push({ kind: 'code', text: match[1], raw: match[0] });
    last = start + match[0].length;
  }
  if (last < body.length) out.push({ kind: 'text', text: body.slice(last) });
  return out;
}

/** Splits one line into plain text and inline code. */
export function splitInline(line: string): InlinePart[] {
  const out: InlinePart[] = [];
  let last = 0;
  for (const match of line.matchAll(INLINE)) {
    const start = match.index;
    if (start > last) out.push({ code: false, text: line.slice(last, start) });
    out.push({ code: true, text: match[1] });
    last = start + match[0].length;
  }
  if (last < line.length) out.push({ code: false, text: line.slice(last) });
  return out;
}

export type Line =
  | { kind: 'gap' }
  | { kind: 'heading'; text: string }
  | { kind: 'row'; name: string; value: string }
  | { kind: 'text'; text: string };

const HEADING = /^##\s+(.+?)\s*$/;

/**
 * Reads the plain-text part of a note line by line:
 *   "## Docker"            a heading
 *   "Stop :: docker stop"  a row: the name on the left, the text or command on the right
 */
export function parseLines(text: string): Line[] {
  return text
    .replace(/^\n+|\n+$/g, '')
    .split('\n')
    .map((line): Line => {
      if (!line.trim()) return { kind: 'gap' };
      const heading = HEADING.exec(line);
      if (heading) return { kind: 'heading', text: heading[1] };
      const at = line.indexOf('::');
      const name = at < 0 ? '' : line.slice(0, at).trim();
      const value = at < 0 ? '' : line.slice(at + 2).trim();
      if (name && value) return { kind: 'row', name, value: value.replace(/^`(.+)`$/, '$1') };
      return { kind: 'text', text: line };
    });
}

/** The first lines of a note as plain words, for the list. Code marks are removed. */
export function snippet(body: string): string {
  return body
    .replace(/```[^\S\n]*\n?/g, '')
    .replace(/`/g, '')
    .split('\n')
    .map((line) =>
      line
        .trim()
        .replace(/^##\s+/, '')
        .replace(/\s*::\s*/, ': '),
    )
    .filter(Boolean)
    .join(' · ');
}

export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * The note text as safe HTML with the code marks wrapped in <span class="hl">.
 * It sits behind the editor's text box, so the marked words show while you type.
 * The characters are identical to the text, so the two line up exactly.
 */
export function highlightHtml(body: string): string {
  const html = splitBlocks(body)
    .map((segment) => {
      if (segment.kind === 'code') return `<span class="hl">${escapeHtml(segment.raw)}</span>`;
      return escapeHtml(segment.text).replace(INLINE, (mark) => `<span class="hl">${mark}</span>`);
    })
    .join('');
  // A trailing space keeps a final empty line the same height as in the text box.
  return `${html}\n `;
}

export interface Edit {
  value: string;
  selectionStart: number;
  selectionEnd: number;
}

/**
 * Marks the selected words as code, or removes the mark if they already are.
 * One line becomes inline code; several lines become a code block.
 */
export function toggleCode(value: string, start: number, end: number): Edit {
  const before = value.slice(0, start);
  const selected = value.slice(start, end);
  const after = value.slice(end);

  const replace = (text: string): Edit => ({
    value: before + text + after,
    selectionStart: start,
    selectionEnd: start + text.length,
  });

  // The selection includes the marks: remove them.
  if (/^```[\s\S]*```$/.test(selected) && selected.length >= 6) {
    return replace(selected.replace(/^```[^\S\n]*\n?/, '').replace(/\n?```$/, ''));
  }
  if (selected.length >= 2 && selected.startsWith('`') && selected.endsWith('`')) {
    return replace(selected.replace(/^`+|`+$/g, ''));
  }

  // The marks sit just outside the selection: remove them.
  if (before.endsWith('`') && after.startsWith('`') && !selected.includes('`')) {
    return {
      value: before.slice(0, -1) + selected + after.slice(1),
      selectionStart: start - 1,
      selectionEnd: end - 1,
    };
  }

  if (selected.includes('\n')) {
    return replace('```\n' + selected.replace(/^\n+|\n+$/g, '') + '\n```');
  }
  return replace('`' + selected + '`');
}
