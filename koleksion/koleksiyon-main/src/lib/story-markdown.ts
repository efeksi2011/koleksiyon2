export type StoryInlineToken =
  | { type: 'text'; text: string }
  | { type: 'bold'; text: string }
  | { type: 'italic'; text: string }
  | { type: 'link'; label: string; url: string };

export type StoryBlock =
  | { type: 'paragraph'; tokens: StoryInlineToken[] }
  | { type: 'blockquote'; tokens: StoryInlineToken[] };

/**
 * Güvenli URL kontrolü (yalnızca http, https veya göreli / bağlantılara izin verir)
 */
export function sanitizeLinkUrl(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (/^(https?:\/\/|\/)/i.test(trimmed)) {
    return trimmed;
  }
  return null;
}

/**
 * Satır içi biçimlendirmeyi ayrıştırır: **kalın**, *italik*, [bağlantı](url)
 */
export function parseInlineTokens(line: string): StoryInlineToken[] {
  const tokens: StoryInlineToken[] = [];
  const pattern = /(\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)]+\))/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(line)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ type: 'text', text: line.slice(lastIndex, match.index) });
    }

    const tokenStr = match[0];
    if (tokenStr.startsWith('**') && tokenStr.endsWith('**')) {
      tokens.push({ type: 'bold', text: tokenStr.slice(2, -2) });
    } else if (tokenStr.startsWith('*') && tokenStr.endsWith('*')) {
      tokens.push({ type: 'italic', text: tokenStr.slice(1, -1) });
    } else if (tokenStr.startsWith('[')) {
      const linkMatch = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(tokenStr);
      if (linkMatch) {
        const safeUrl = sanitizeLinkUrl(linkMatch[2]);
        if (safeUrl) {
          tokens.push({ type: 'link', label: linkMatch[1], url: safeUrl });
        } else {
          tokens.push({ type: 'text', text: linkMatch[1] });
        }
      } else {
        tokens.push({ type: 'text', text: tokenStr });
      }
    }

    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < line.length) {
    tokens.push({ type: 'text', text: line.slice(lastIndex) });
  }

  return tokens;
}

/**
 * Parça hikâyesi metnini bloklara (paragraf ve alıntı) dönüştürür.
 * Şartname Madde 7.6: kalın, italik, bağlantı ve alıntı desteği.
 */
export function parseStoryMarkdown(markdown: string): StoryBlock[] {
  if (!markdown || !markdown.trim()) return [];

  const lines = markdown.split(/\r?\n/);
  const blocks: StoryBlock[] = [];

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed) continue;

    if (trimmed.startsWith('>')) {
      const quoteContent = trimmed.replace(/^>\s*/, '');
      blocks.push({
        type: 'blockquote',
        tokens: parseInlineTokens(quoteContent),
      });
    } else {
      blocks.push({
        type: 'paragraph',
        tokens: parseInlineTokens(trimmed),
      });
    }
  }

  return blocks;
}
