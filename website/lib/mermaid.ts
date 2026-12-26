import type { Mermaid } from "mermaid";

let mermaidPromise: Promise<Mermaid> | null = null;
let lastInitializedTheme: "dark" | "light" | null = null;
let renderCounter = 0;

async function getMermaid(isDark: boolean): Promise<Mermaid> {
  if (!mermaidPromise) {
    mermaidPromise = import("mermaid").then((mod) => mod.default);
  }
  const mermaid = await mermaidPromise;
  const targetTheme = isDark ? "dark" : "light";

  if (lastInitializedTheme !== targetTheme) {
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: "strict",
      theme: "base",
      fontFamily:
        'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      flowchart: {
        useMaxWidth: true,
        curve: "basis",
        padding: 16,
      },
      sequence: {
        useMaxWidth: true,
      },
      themeVariables: isDark
        ? {
            darkMode: true,
            background: "transparent",
            primaryColor: "#27272a",
            primaryTextColor: "#f4f4f5",
            primaryBorderColor: "#52525b",
            secondaryColor: "#1f2937",
            secondaryTextColor: "#e4e4e7",
            secondaryBorderColor: "#3f3f46",
            tertiaryColor: "#18181b",
            tertiaryTextColor: "#d4d4d8",
            tertiaryBorderColor: "#3f3f46",
            lineColor: "#a1a1aa",
            textColor: "#f4f4f5",
            mainBkg: "#27272a",
            nodeBorder: "#52525b",
            clusterBkg: "rgba(255, 255, 255, 0.04)",
            clusterBorder: "#3f3f46",
            edgeLabelBackground: "#18181b",
            titleColor: "#f4f4f5",
            noteBkgColor: "#27272a",
            noteTextColor: "#f4f4f5",
            noteBorderColor: "#52525b",
            actorBkg: "#27272a",
            actorBorder: "#52525b",
            actorTextColor: "#f4f4f5",
            actorLineColor: "#71717a",
            signalColor: "#a1a1aa",
            signalTextColor: "#f4f4f5",
            labelBoxBkgColor: "#27272a",
            labelBoxBorderColor: "#52525b",
            labelTextColor: "#f4f4f5",
            loopTextColor: "#e4e4e7",
            activationBorderColor: "#71717a",
            activationBkgColor: "#3f3f46",
            fontSize: "14px",
          }
        : {
            darkMode: false,
            background: "transparent",
            primaryColor: "#f4f4f5",
            primaryTextColor: "#18181b",
            primaryBorderColor: "#a1a1aa",
            secondaryColor: "#e4e4e7",
            secondaryTextColor: "#18181b",
            secondaryBorderColor: "#a1a1aa",
            tertiaryColor: "#fafafa",
            tertiaryTextColor: "#27272a",
            tertiaryBorderColor: "#d4d4d8",
            lineColor: "#52525b",
            textColor: "#18181b",
            mainBkg: "#f4f4f5",
            nodeBorder: "#a1a1aa",
            clusterBkg: "rgba(0, 0, 0, 0.03)",
            clusterBorder: "#d4d4d8",
            edgeLabelBackground: "#ffffff",
            titleColor: "#18181b",
            noteBkgColor: "#f4f4f5",
            noteTextColor: "#18181b",
            noteBorderColor: "#a1a1aa",
            actorBkg: "#f4f4f5",
            actorBorder: "#a1a1aa",
            actorTextColor: "#18181b",
            actorLineColor: "#71717a",
            signalColor: "#52525b",
            signalTextColor: "#18181b",
            labelBoxBkgColor: "#f4f4f5",
            labelBoxBorderColor: "#a1a1aa",
            labelTextColor: "#18181b",
            loopTextColor: "#27272a",
            activationBorderColor: "#71717a",
            activationBkgColor: "#e4e4e7",
            fontSize: "14px",
          },
    });
    lastInitializedTheme = targetTheme;
  }

  return mermaid;
}

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function cleanupMermaidTemp(id: string) {
  const stray = document.getElementById(id);
  if (stray && stray.parentElement === document.body) {
    stray.remove();
  }
  const strayContainer = document.getElementById(`d${id}`);
  if (strayContainer && strayContainer.parentElement === document.body) {
    strayContainer.remove();
  }
}

export function setMermaidBlockView(
  block: HTMLElement,
  view: "diagram" | "code"
): void {
  block.setAttribute("data-view", view);
  const buttons = block.querySelectorAll<HTMLButtonElement>(
    ".mermaid-view-toggle"
  );
  buttons.forEach((btn) => {
    const isActive = btn.getAttribute("data-target-view") === view;
    btn.classList.toggle("is-active", isActive);
    btn.setAttribute("aria-selected", String(isActive));
  });
}

export async function renderMermaidDiagrams(
  root: HTMLElement,
  options: { isDark: boolean; isCancelled?: () => boolean }
): Promise<void> {
  const blocks = Array.from(
    root.querySelectorAll<HTMLElement>(".mermaid-block-container")
  );
  if (blocks.length === 0) return;

  const targetTheme = options.isDark ? "dark" : "light";
  const pendingBlocks = blocks.filter(
    (block) =>
      block.getAttribute("data-mermaid-rendered") !== "true" ||
      block.getAttribute("data-mermaid-theme") !== targetTheme
  );
  if (pendingBlocks.length === 0) return;

  const mermaid = await getMermaid(options.isDark);
  if (options.isCancelled?.()) return;

  for (const block of pendingBlocks) {
    if (options.isCancelled?.()) return;

    const encodedSource = block.getAttribute("data-mermaid-source") || "";
    const diagramEl = block.querySelector<HTMLElement>(".mermaid-diagram");
    const downloadBtn = block.querySelector<HTMLButtonElement>(
      ".mermaid-download-btn"
    );
    if (!diagramEl) continue;

    let source = "";
    try {
      source = decodeURIComponent(encodedSource).trim();
    } catch {
      source = encodedSource.trim();
    }

    if (!source) {
      diagramEl.innerHTML = `<div class="mermaid-error">Empty Mermaid diagram.</div>`;
      block.setAttribute("data-mermaid-rendered", "error");
      block.setAttribute("data-mermaid-theme", targetTheme);
      if (downloadBtn) downloadBtn.disabled = true;
      continue;
    }

    renderCounter += 1;
    const renderId = `mdgo-mermaid-${Date.now()}-${renderCounter}`;

    try {
      const { svg, bindFunctions } = await mermaid.render(renderId, source);
      if (options.isCancelled?.()) {
        cleanupMermaidTemp(renderId);
        return;
      }

      diagramEl.innerHTML = svg;
      bindFunctions?.(diagramEl);

      block.setAttribute("data-mermaid-rendered", "true");
      block.setAttribute("data-mermaid-theme", targetTheme);
      if (downloadBtn) downloadBtn.disabled = false;
    } catch (err) {
      cleanupMermaidTemp(renderId);
      if (options.isCancelled?.()) return;

      const message =
        err instanceof Error ? err.message : "Failed to render Mermaid diagram";
      diagramEl.innerHTML = `<div class="mermaid-error" role="alert"><div class="mermaid-error-title">Unable to render Mermaid diagram</div><div class="mermaid-error-message">${escapeHtml(
        message
      )}</div></div>`;
      block.setAttribute("data-mermaid-rendered", "error");
      block.setAttribute("data-mermaid-theme", targetTheme);
      if (downloadBtn) downloadBtn.disabled = true;
    }
  }
}

export function downloadMermaidSvg(block: HTMLElement): boolean {
  const svgEl = block.querySelector<SVGSVGElement>(".mermaid-diagram svg");
  if (!svgEl) return false;

  const cloned = svgEl.cloneNode(true) as SVGSVGElement;
  if (!cloned.getAttribute("xmlns")) {
    cloned.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  }

  const serializer = new XMLSerializer();
  const svgString = serializer.serializeToString(cloned);
  const blob = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = "mermaid-diagram.svg";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  return true;
}
