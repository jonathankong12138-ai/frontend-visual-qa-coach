#!/usr/bin/env node

import { mkdir, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";

const VIEWPORTS = [
  { name: "375x812", width: 375, height: 812 },
  { name: "390x844", width: 390, height: 844 },
  { name: "414x896", width: 414, height: 896 },
  { name: "430x932", width: 430, height: 932 },
  { name: "768x1024", width: 768, height: 1024 },
  { name: "1024x768", width: 1024, height: 768 },
  { name: "1440x900", width: 1440, height: 900 },
  { name: "1920x1080", width: 1920, height: 1080 },
];

function parseArgs(argv) {
  const args = {
    out: ".visual-qa",
    wait: 500,
    fullPage: true,
  };

  for (let i = 2; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--help" || arg === "-h") {
      args.help = true;
    } else if (arg === "--url") {
      args.url = argv[++i];
    } else if (arg === "--out") {
      args.out = argv[++i];
    } else if (arg === "--wait") {
      args.wait = Number(argv[++i]);
    } else if (arg === "--viewport") {
      args.viewport = argv[++i];
    } else if (arg === "--no-full-page") {
      args.fullPage = false;
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }

  return args;
}

function printHelp() {
  console.log(`Frontend visual QA audit

Usage:
  node visual-audit.mjs --url http://localhost:5173 --out .visual-qa

Options:
  --url <url>          Page URL to audit. Required.
  --out <dir>          Output directory. Default: .visual-qa
  --wait <ms>          Extra wait after load. Default: 500
  --viewport <size>    Comma-separated viewport names, e.g. 375x812,1440x900
  --no-full-page       Capture only the viewport instead of full page
  --help               Show this help
`);
}

function pickViewports(selection) {
  if (!selection) return VIEWPORTS;
  const requested = new Set(selection.split(",").map((item) => item.trim()).filter(Boolean));
  const picked = VIEWPORTS.filter((viewport) => requested.has(viewport.name));
  const missing = [...requested].filter((name) => !VIEWPORTS.some((viewport) => viewport.name === name));
  if (missing.length) {
    throw new Error(`Unknown viewport(s): ${missing.join(", ")}`);
  }
  return picked;
}

async function collectPageSignals(page) {
  return page.evaluate(({ maxOverlapPairs }) => {
    const importantSelector = [
      "a",
      "button",
      "input",
      "select",
      "textarea",
      "label",
      "summary",
      "[role='button']",
      "[role='link']",
      "[role='tab']",
      "[role='menuitem']",
      "h1",
      "h2",
      "h3",
      "h4",
      "p",
      "li",
      "img",
      "video",
      "canvas",
      "svg",
      "header",
      "nav",
      "main",
      "footer",
      "[data-visual-qa]",
    ].join(",");

    const isElementVisible = (el) => {
      const style = window.getComputedStyle(el);
      const rect = el.getBoundingClientRect();
      return (
        style.display !== "none" &&
        style.visibility !== "hidden" &&
        Number(style.opacity || "1") > 0.01 &&
        rect.width > 0 &&
        rect.height > 0
      );
    };

    const selectorFor = (el) => {
      const tag = el.tagName.toLowerCase();
      const id = el.id ? `#${CSS.escape(el.id)}` : "";
      const testId = el.getAttribute("data-testid") || el.getAttribute("data-test");
      const qa = testId ? `[data-testid="${testId}"]` : "";
      const className = typeof el.className === "string"
        ? el.className.trim().split(/\s+/).slice(0, 3).filter(Boolean).map((name) => `.${CSS.escape(name)}`).join("")
        : "";
      return `${tag}${id}${qa}${id || qa ? "" : className}`;
    };

    const textPreview = (el) => {
      const text = (el.innerText || el.getAttribute("aria-label") || el.alt || "").replace(/\s+/g, " ").trim();
      return text.length > 90 ? `${text.slice(0, 87)}...` : text;
    };

    const rectFor = (el) => {
      const rect = el.getBoundingClientRect();
      return {
        left: Math.round(rect.left),
        top: Math.round(rect.top),
        right: Math.round(rect.right),
        bottom: Math.round(rect.bottom),
        width: Math.round(rect.width),
        height: Math.round(rect.height),
      };
    };

    const all = [...document.querySelectorAll("body *")].filter(isElementVisible);
    const important = [...document.querySelectorAll(importantSelector)]
      .filter(isElementVisible)
      .slice(0, 450);

    const viewport = {
      width: window.innerWidth,
      height: window.innerHeight,
      scrollWidth: document.documentElement.scrollWidth,
      scrollHeight: document.documentElement.scrollHeight,
      clientWidth: document.documentElement.clientWidth,
      clientHeight: document.documentElement.clientHeight,
    };

    const horizontalOverflow = all
      .map((el) => ({ el, rect: rectFor(el) }))
      .filter(({ rect }) => rect.left < -2 || rect.right > viewport.width + 2)
      .slice(0, 80)
      .map(({ el, rect }) => ({
        selector: selectorFor(el),
        text: textPreview(el),
        rect,
      }));

    const clippedText = all
      .filter((el) => {
        const text = textPreview(el);
        if (!text || text.length < 3) return false;
        const style = window.getComputedStyle(el);
        const clipsX = ["hidden", "clip", "auto", "scroll"].includes(style.overflowX);
        const clipsY = ["hidden", "clip", "auto", "scroll"].includes(style.overflowY);
        return (clipsX && el.scrollWidth > el.clientWidth + 2) || (clipsY && el.scrollHeight > el.clientHeight + 2);
      })
      .slice(0, 80)
      .map((el) => ({
        selector: selectorFor(el),
        text: textPreview(el),
        rect: rectFor(el),
        scrollWidth: el.scrollWidth,
        clientWidth: el.clientWidth,
        scrollHeight: el.scrollHeight,
        clientHeight: el.clientHeight,
      }));

    const smallText = all
      .filter((el) => {
        const text = textPreview(el);
        if (!text || text.length < 3) return false;
        const style = window.getComputedStyle(el);
        const fontSize = Number.parseFloat(style.fontSize);
        return Number.isFinite(fontSize) && fontSize < 12;
      })
      .slice(0, 80)
      .map((el) => ({
        selector: selectorFor(el),
        text: textPreview(el),
        fontSize: window.getComputedStyle(el).fontSize,
        rect: rectFor(el),
      }));

    const touchTargets = [...document.querySelectorAll("a,button,input,select,textarea,summary,[role='button'],[role='link'],[role='tab'],[tabindex]")]
      .filter(isElementVisible)
      .filter((el) => {
        const rect = el.getBoundingClientRect();
        return window.innerWidth <= 430 && (rect.width < 44 || rect.height < 44);
      })
      .slice(0, 80)
      .map((el) => ({
        selector: selectorFor(el),
        text: textPreview(el),
        rect: rectFor(el),
      }));

    const mediaIssues = [...document.querySelectorAll("img,video,canvas,svg")]
      .filter(isElementVisible)
      .map((el) => {
        const rect = el.getBoundingClientRect();
        const naturalWidth = el.naturalWidth || el.videoWidth || 0;
        const naturalHeight = el.naturalHeight || el.videoHeight || 0;
        const naturalRatio = naturalWidth && naturalHeight ? naturalWidth / naturalHeight : null;
        const renderedRatio = rect.width && rect.height ? rect.width / rect.height : null;
        const ratioDelta = naturalRatio && renderedRatio ? Math.abs(renderedRatio - naturalRatio) / naturalRatio : 0;
        return {
          el,
          issue: rect.width === 0 || rect.height === 0 || ratioDelta > 0.28,
          ratioDelta,
        };
      })
      .filter((entry) => entry.issue)
      .slice(0, 80)
      .map(({ el, ratioDelta }) => ({
        selector: selectorFor(el),
        text: textPreview(el),
        rect: rectFor(el),
        ratioDelta: Number(ratioDelta.toFixed(2)),
      }));

    const candidates = important.map((el) => ({ el, rect: rectFor(el), selector: selectorFor(el), text: textPreview(el) }));
    const overlaps = [];
    for (let i = 0; i < candidates.length; i += 1) {
      for (let j = i + 1; j < candidates.length; j += 1) {
        const a = candidates[i];
        const b = candidates[j];
        if (a.el.contains(b.el) || b.el.contains(a.el)) continue;
        const area = Math.max(0, Math.min(a.rect.right, b.rect.right) - Math.max(a.rect.left, b.rect.left))
          * Math.max(0, Math.min(a.rect.bottom, b.rect.bottom) - Math.max(a.rect.top, b.rect.top));
        if (area < 144) continue;
        const smallerArea = Math.max(1, Math.min(a.rect.width * a.rect.height, b.rect.width * b.rect.height));
        if (area / smallerArea < 0.18) continue;
        overlaps.push({
          area: Math.round(area),
          a: { selector: a.selector, text: a.text, rect: a.rect },
          b: { selector: b.selector, text: b.text, rect: b.rect },
        });
        if (overlaps.length >= maxOverlapPairs) break;
      }
      if (overlaps.length >= maxOverlapPairs) break;
    }

    const fixedOrSticky = all
      .filter((el) => {
        const style = window.getComputedStyle(el);
        const rect = el.getBoundingClientRect();
        return ["fixed", "sticky"].includes(style.position) && rect.height > viewport.height * 0.18;
      })
      .slice(0, 30)
      .map((el) => ({
        selector: selectorFor(el),
        text: textPreview(el),
        position: window.getComputedStyle(el).position,
        rect: rectFor(el),
      }));

    return {
      url: window.location.href,
      title: document.title,
      viewport,
      hasHorizontalPageScroll: viewport.scrollWidth > viewport.clientWidth + 2,
      horizontalOverflow,
      clippedText,
      smallText,
      touchTargets,
      mediaIssues,
      overlaps,
      fixedOrSticky,
    };
  }, { maxOverlapPairs: 100 });
}

async function loadPlaywright() {
  const candidates = [];

  try {
    const requireFromCwd = createRequire(path.join(process.cwd(), "package.json"));
    candidates.push(() => requireFromCwd("playwright"));
  } catch {
    // Ignore and try native ESM resolution below.
  }

  candidates.push(() => import("playwright"));

  for (const load of candidates) {
    try {
      return await load();
    } catch {
      // Try the next resolution strategy.
    }
  }

  throw new Error("Playwright is required. Run this from a project that already has Playwright installed, or install Playwright before using this script.");
}

function summarizeSignals(result) {
  const signals = result.signals;
  const items = [];
  if (signals.hasHorizontalPageScroll) {
    items.push(`- Page has horizontal scroll: scrollWidth ${signals.viewport.scrollWidth} > clientWidth ${signals.viewport.clientWidth}`);
  }
  if (signals.horizontalOverflow.length) {
    items.push(`- ${signals.horizontalOverflow.length} visible element(s) extend outside the viewport.`);
  }
  if (signals.clippedText.length) {
    items.push(`- ${signals.clippedText.length} text element(s) appear clipped or scroll inside their container.`);
  }
  if (signals.smallText.length) {
    items.push(`- ${signals.smallText.length} text element(s) are below 12px.`);
  }
  if (signals.touchTargets.length) {
    items.push(`- ${signals.touchTargets.length} mobile touch target(s) are smaller than 44px in one dimension.`);
  }
  if (signals.mediaIssues.length) {
    items.push(`- ${signals.mediaIssues.length} media element(s) may be zero-sized or distorted.`);
  }
  if (signals.overlaps.length) {
    items.push(`- ${signals.overlaps.length} important element overlap candidate(s) detected.`);
  }
  if (signals.fixedOrSticky.length) {
    items.push(`- ${signals.fixedOrSticky.length} fixed/sticky element(s) occupy more than 18% of viewport height.`);
  }
  return items.length ? items.join("\n") : "- No automated layout risk signals found. Still inspect the screenshot manually.";
}

async function main() {
  const args = parseArgs(process.argv);
  if (args.help) {
    printHelp();
    return;
  }
  if (!args.url) {
    throw new Error("Missing required --url");
  }

  const { chromium } = await loadPlaywright();

  const viewports = pickViewports(args.viewport);
  const outputDir = path.resolve(args.out);
  const screenshotDir = path.join(outputDir, "screenshots");
  await mkdir(screenshotDir, { recursive: true });

  const browser = await chromium.launch({ headless: true });
  const results = [];

  try {
    for (const viewport of viewports) {
      const page = await browser.newPage({ viewport: { width: viewport.width, height: viewport.height } });
      page.setDefaultTimeout(20_000);
      await page.goto(args.url, { waitUntil: "domcontentloaded" });
      await page.waitForLoadState("networkidle", { timeout: 5_000 }).catch(() => {});
      if (args.wait > 0) await page.waitForTimeout(args.wait);

      const screenshotPath = path.join(screenshotDir, `${viewport.name}.png`);
      await page.screenshot({ path: screenshotPath, fullPage: args.fullPage });
      const signals = await collectPageSignals(page);

      results.push({
        viewport,
        screenshot: screenshotPath,
        signals,
      });

      await page.close();
    }
  } finally {
    await browser.close();
  }

  const auditPath = path.join(outputDir, "audit.json");
  await writeFile(auditPath, `${JSON.stringify({ url: args.url, generatedAt: new Date().toISOString(), results }, null, 2)}\n`, "utf8");

  const report = [
    "# Frontend Visual QA Audit",
    "",
    `URL: ${args.url}`,
    `Generated: ${new Date().toISOString()}`,
    "",
    "## Viewport Signals",
    "",
    ...results.flatMap((result) => [
      `### ${result.viewport.name}`,
      "",
      `Screenshot: ${result.screenshot}`,
      "",
      summarizeSignals(result),
      "",
    ]),
    "## Next Step",
    "",
    "Inspect the screenshots manually and convert confirmed issues into the development-Codex prompt plus development-skill upgrade rules.",
    "",
  ].join("\n");

  const reportPath = path.join(outputDir, "report.md");
  await writeFile(reportPath, report, "utf8");

  console.log(`Wrote ${auditPath}`);
  console.log(`Wrote ${reportPath}`);
  console.log(`Wrote screenshots to ${screenshotDir}`);
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
