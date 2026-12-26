"use client";

import { ScrollArea } from "@/components/ui/scroll-area";
import { useEditor } from "@/contexts/editor-context";
import { parseMarkdown } from "@/lib/markdown";
import {
  downloadMermaidSvg,
  renderMermaidDiagrams,
  setMermaidBlockView,
} from "@/lib/mermaid";
import morphdom from "morphdom";
import { useTheme } from "next-themes";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { toast } from "sonner";

interface MarkdownPreviewProps {
  /** When true, show preview even in edit mode (e.g. in focus mode overlay) */
  forceShow?: boolean;
  /** Apply reading-optimized layout (used in focus mode) */
  readingMode?: boolean;
}

export default function MarkdownPreview({
  forceShow = false,
  readingMode = false,
}: MarkdownPreviewProps = {}) {
  const { currentFile, mode } = useEditor();
  const { resolvedTheme } = useTheme();
  const previewRef = useRef<HTMLDivElement>(null);
  const content = currentFile?.content || "";
  const isDark = resolvedTheme === "dark";

  const html = useMemo(() => {
    if (!content) return "";
    return parseMarkdown(content);
  }, [content]);

  useLayoutEffect(() => {
    if (!previewRef.current) return;
    const temp = document.createElement("div");
    temp.innerHTML = html;
    morphdom(previewRef.current, temp, {
      childrenOnly: true,
      onBeforeElUpdated(fromEl, toEl) {
        if (
          fromEl instanceof HTMLElement &&
          toEl instanceof HTMLElement &&
          fromEl.classList.contains("mermaid-block-container") &&
          toEl.classList.contains("mermaid-block-container") &&
          fromEl.getAttribute("data-mermaid-source") ===
            toEl.getAttribute("data-mermaid-source") &&
          (fromEl.getAttribute("data-mermaid-rendered") === "true" ||
            fromEl.getAttribute("data-mermaid-rendered") === "error")
        ) {
          return false;
        }
        return true;
      },
    });
  }, [html]);

  useEffect(() => {
    const container = previewRef.current;
    if (!container) return;

    let cancelled = false;
    void renderMermaidDiagrams(container, {
      isDark,
      isCancelled: () => cancelled,
    });

    return () => {
      cancelled = true;
    };
  }, [html, isDark, mode, forceShow]);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;

      const viewToggle = target.closest(
        ".mermaid-view-toggle"
      ) as HTMLButtonElement | null;
      if (viewToggle) {
        const block = viewToggle.closest(
          ".mermaid-block-container"
        ) as HTMLElement | null;
        const nextView = viewToggle.getAttribute("data-target-view");
        if (block && (nextView === "diagram" || nextView === "code")) {
          setMermaidBlockView(block, nextView);
        }
        return;
      }

      const downloadBtn = target.closest(
        ".mermaid-download-btn"
      ) as HTMLButtonElement | null;
      if (downloadBtn) {
        if (downloadBtn.disabled) return;
        const block = downloadBtn.closest(
          ".mermaid-block-container"
        ) as HTMLElement | null;
        if (block && downloadMermaidSvg(block)) {
          toast.success("SVG downloaded", { duration: 2000 });
        }
        return;
      }

      const button = target.closest(
        ".code-copy-button"
      ) as HTMLButtonElement | null;
      if (!button) return;

      const code = button.getAttribute("data-code");
      if (code) {
        navigator.clipboard.writeText(decodeURIComponent(code)).then(() => {
          toast.success("Code copied to clipboard", {
            duration: 2000,
          });

          const originalText = button.innerHTML;
          button.innerHTML = `
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="mr-1.5"><path d="M20 6 9 17l-5-5"/></svg>
            Copied!
          `;
          setTimeout(() => {
            button.innerHTML = originalText;
          }, 2000);
        });
      }
    };

    const container = previewRef.current;
    if (container) {
      container.addEventListener("click", handleClick);
    }

    return () => {
      if (container) {
        container.removeEventListener("click", handleClick);
      }
    };
  }, []);

  if (!currentFile || (mode === "edit" && !forceShow)) {
    return null;
  }

  return (
    <ScrollArea className="h-full markdown-preview-scroll">
      <div className="markdown-preview-page">
        <div
          ref={previewRef}
          id="markdown-preview"
          className={
            readingMode
              ? "prose-reading p-6 md:p-12 lg:p-16 max-w-4xl md:max-w-5xl lg:max-w-6xl xl:max-w-7xl mx-auto text-base md:text-lg leading-relaxed w-full"
              : "p-4 md:p-12 max-w-4xl mx-auto"
          }
        />
      </div>
    </ScrollArea>
  );
}
