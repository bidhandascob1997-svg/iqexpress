/**
 * IQ Express — MathRenderer Component
 * Renders LaTeX formulas using KaTeX while ensuring Bengali text & English digits (0-9) render cleanly.
 */

import React, { useMemo } from 'react';
import katex from 'katex';

interface MathRendererProps {
  text?: string;
  inline?: boolean;
  className?: string;
}

export const MathRenderer: React.FC<MathRendererProps> = ({ text = '', inline = true, className = '' }) => {
  const renderedElements = useMemo(() => {
    if (!text) return null;

    // Pattern to split text into math segments ($...$, $$...$$, \(...\), \[...\]) and regular text
    const regex = /(\$\$.*?\$\$|\$.*?\$|\\\(.*?\\\)|\\\[.*?\\\])/gs;
    const parts = text.split(regex);

    return parts.map((part, idx) => {
      if (!part) return null;

      let mathContent = '';
      let isDisplayMode = false;
      let isMath = false;

      if (part.startsWith('$$') && part.endsWith('$$')) {
        mathContent = part.slice(2, -2).trim();
        isDisplayMode = true;
        isMath = true;
      } else if (part.startsWith('$') && part.endsWith('$') && part.length > 2) {
        mathContent = part.slice(1, -1).trim();
        isDisplayMode = false;
        isMath = true;
      } else if (part.startsWith('\\[') && part.endsWith('\\]')) {
        mathContent = part.slice(2, -2).trim();
        isDisplayMode = true;
        isMath = true;
      } else if (part.startsWith('\\(') && part.endsWith('\\)')) {
        mathContent = part.slice(2, -2).trim();
        isDisplayMode = false;
        isMath = true;
      } else if (part.includes('\\frac') || part.includes('\\sqrt') || part.includes('^') || part.includes('_') || part.includes('\\times')) {
        // Fallback heuristic if dollar signs were omitted but LaTeX command is present
        mathContent = part.trim();
        isDisplayMode = !inline;
        isMath = true;
      }

      if (isMath && mathContent) {
        try {
          const html = katex.renderToString(mathContent, {
            displayMode: isDisplayMode,
            throwOnError: false,
            strict: false,
          });
          return (
            <span
              key={idx}
              className={isDisplayMode ? 'block my-2 text-center overflow-x-auto py-1' : 'inline-block mx-0.5 align-middle'}
              dangerouslySetInnerHTML={{ __html: html }}
            />
          );
        } catch (e) {
          return <code key={idx} className="bg-red-50 text-red-600 px-1 py-0.5 rounded text-sm font-mono">{part}</code>;
        }
      }

      // Normal Bengali text (English digits are untouched)
      return <span key={idx}>{part}</span>;
    });
  }, [text, inline]);

  return <span className={`math-content ${className}`}>{renderedElements}</span>;
};
