import { marked } from "marked";
import { markedHighlight } from "marked-highlight";
import hljs from "highlight.js";

// Helper to wrap highlighted code lines with line numbers
function wrapCodeLines(highlighted: string): string {
  const splitLines = highlighted.split("\n");
  return splitLines
    .map((line, i) => {
      // Don't add a line for the very last empty line if it exists
      if (i === splitLines.length - 1 && line === "") return "";
      return `<div class="code-line"><span class="line-number">${
        i + 1
      }</span><span class="line-content">${line}</span></div>`;
    })
    .join("");
}

// Custom renderer for code blocks
const renderer = {
  code({ text, lang }: { text: string; lang?: string }): string {
    const rawLang = (lang || "").trim();
    const language = rawLang || "plaintext";
    const normalizedLang = language.toLowerCase();
    const encodedSource = encodeURIComponent(text);

    const hlHighlight = hljs.getLanguage(normalizedLang)
      ? normalizedLang
      : "plaintext";
    const highlighted = hljs.highlight(text, { language: hlHighlight }).value;
    const lines = wrapCodeLines(highlighted);

    if (normalizedLang === "mermaid") {
      return `
      <div class="code-block-container mermaid-block-container" data-mermaid-source="${encodedSource}" data-view="diagram">
        <div class="code-block-header mermaid-block-header">
          <div class="mermaid-header-left">
            <span class="code-block-lang">mermaid</span>
            <div class="mermaid-view-tabs" role="tablist" aria-label="Mermaid view mode">
              <button type="button" class="mermaid-view-toggle is-active" data-target-view="diagram" role="tab" aria-selected="true">Diagram</button>
              <button type="button" class="mermaid-view-toggle" data-target-view="code" role="tab" aria-selected="false">Code</button>
            </div>
          </div>
          <div class="mermaid-header-actions">
            <button type="button" class="code-copy-button mermaid-download-btn" title="Download SVG" aria-label="Download SVG" disabled>
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>
              <span>SVG</span>
            </button>
            <button type="button" class="code-copy-button" data-code="${encodedSource}">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="mr-1.5"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>
              Copy
            </button>
          </div>
        </div>
        <div class="mermaid-diagram-view">
          <div class="mermaid-diagram" aria-live="polite">
            <div class="mermaid-loading">Rendering diagram…</div>
          </div>
        </div>
        <div class="mermaid-code-view">
          <pre><code class="hljs language-mermaid">${lines}</code></pre>
        </div>
      </div>
    `;
    }

    return `
      <div class="code-block-container">
        <div class="code-block-header">
          <span class="code-block-lang">${language}</span>
          <button class="code-copy-button" data-code="${encodedSource}">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="mr-1.5"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>
            Copy
          </button>
        </div>
        <pre><code class="hljs language-${language}">${lines}</code></pre>
      </div>
    `;
  },
};

// Configure marked with custom renderer and GFM
marked.use({
  renderer,
  gfm: true,
  breaks: true,
});

/**
 * Parse markdown to HTML
 */
export function parseMarkdown(markdown: string): string {
  return marked.parse(markdown) as string;
}

/**
 * Sanitize markdown content
 */
export function sanitizeMarkdown(content: string): string {
  return content.replace(
    /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
    ""
  );
}

/**
 * Get plain text from markdown (strip formatting)
 */
export function getPlainText(markdown: string): string {
  const html = parseMarkdown(markdown);
  const div = document.createElement("div");
  div.innerHTML = html;
  return div.textContent || div.innerText || "";
}

/**
 * Count words in markdown
 */
export function countWords(markdown: string): number {
  const text = getPlainText(markdown);
  return text.trim().split(/\s+/).length;
}

/**
 * Estimate reading time (assuming 200 words per minute)
 */
export function estimateReadingTime(markdown: string): number {
  const wordCount = countWords(markdown);
  return Math.ceil(wordCount / 200);
}
