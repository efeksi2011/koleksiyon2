'use client';

import React from 'react';
import { parseStoryMarkdown, StoryInlineToken } from '../../lib/story-markdown';

interface StoryMarkdownRendererProps {
  markdown?: string;
  className?: string;
}

function renderInlineTokens(tokens: StoryInlineToken[]) {
  return tokens.map((tok, idx) => {
    switch (tok.type) {
      case 'bold':
        return (
          <strong key={idx} className="font-bold">
            {tok.text}
          </strong>
        );
      case 'italic':
        return (
          <em key={idx} className="italic">
            {tok.text}
          </em>
        );
      case 'link':
        return (
          <a
            key={idx}
            href={tok.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-brand-600 dark:text-brand-400 underline hover:no-underline font-medium"
          >
            {tok.label}
          </a>
        );
      case 'text':
      default:
        return <React.Fragment key={idx}>{tok.text}</React.Fragment>;
    }
  });
}

export const StoryMarkdownRenderer: React.FC<StoryMarkdownRendererProps> = ({
  markdown,
  className = '',
}) => {
  const blocks = parseStoryMarkdown(markdown ?? '');

  if (blocks.length === 0) {
    return (
      <p className={`text-xs opacity-60 italic ${className}`}>
        Bu parça için henüz hikâye metni eklenmemiş.
      </p>
    );
  }

  return (
    <div className={`space-y-2.5 text-sm leading-relaxed ${className}`}>
      {blocks.map((block, idx) =>
        block.type === 'blockquote' ? (
          <blockquote
            key={idx}
            className="border-l-4 border-brand-500 pl-3.5 py-1 italic opacity-90 bg-black/5 dark:bg-white/5 rounded-r"
          >
            {renderInlineTokens(block.tokens)}
          </blockquote>
        ) : (
          <p key={idx}>{renderInlineTokens(block.tokens)}</p>
        )
      )}
    </div>
  );
};
