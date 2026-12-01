"use strict";

const assert = require("node:assert/strict");
const { once } = require("node:events");
const { mkdir, readFile, writeFile } = require("node:fs/promises");
const { createServer } = require("node:http");
const { extname, join, resolve, sep } = require("node:path");
const { chromium } = require("playwright");

const app = resolve(__dirname, "../app");
const report = resolve(__dirname, "../audit-results/planner-readability");
const widths = [320, 390];
const samples = {
  nl: { title: "Schrijf over de waterkringloop", step: "Teken hoe water verdampt" },
  fr: { title: "Décris le cycle de l’eau", step: "Dessine comment l’eau s’évapore" },
};
const mime = {
  ".css": "text/css",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".png": "image/png",
  ".webmanifest": "application/manifest+json",
  ".webp": "image/webp",
};

function localServer() {
  return createServer(async (request, response) => {
    try {
      const pathname = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
      const path = resolve(app, "." + (pathname.endsWith("/") ? pathname + "index.html" : pathname));
      if (!path.startsWith(app + sep)) {
        response.writeHead(404).end();
        return;
      }
      const content = await readFile(path);
      response.writeHead(200, { "Content-Type": mime[extname(path)] ?? "application/octet-stream" });
      response.end(content);
    } catch {
      response.writeHead(404).end();
    }
  });
}

function inspectPlanner() {
  const root = document.documentElement;
  const planner = document.querySelector("#planner");
  const bounds = planner.getBoundingClientRect();
  const tolerance = 1;
  const findings = [];

  if (root.scrollWidth > root.clientWidth + tolerance) {
    const rightEdge = root.clientWidth;
    const overflow = [...document.querySelectorAll("header *, main *, footer *")]
      .map(element => ({ element, box: element.getBoundingClientRect() }))
      .filter(({ element, box }) => {
        const contentRight = box.left + element.scrollWidth;
        return box.width > 0 && Math.max(box.right, contentRight) > rightEdge + tolerance &&
          !element.matches("input, textarea, select") && getComputedStyle(element).overflowX === "visible";
      })
      .sort((left, right) => right.box.right - left.box.right)
      .slice(0, 3)
      .map(({ element }) => element.id ? `#${element.id}` : `${element.localName}.${[...element.classList].join(".")}`);
    const detail = overflow.length ? ` Affected elements: ${overflow.join(", ")}.` : "";
    findings.push(`Page is ${root.scrollWidth - root.clientWidth} px wider than the viewport.${detail}`);
  }

  const controls = document.querySelectorAll("#planner input[type=text], #planner label, #planner button, nav .audience-tab, #menu-toggle");
  for (const control of controls) {
    const box = control.getBoundingClientRect();
    if (!box.width || !box.height) continue;
    const name = control.textContent.trim() || control.labels?.[0]?.textContent.trim() || control.id;
    const container = planner.contains(control) ? bounds : { left: 0, right: root.clientWidth };
    if (box.left < container.left - tolerance || box.right > container.right + tolerance) {
      findings.push(`Outside its layout: ${name}.`);
      continue;
    }

    if (control.matches("input")) continue;
    const range = document.createRange();
    range.selectNodeContents(control);
    const textFits = [...range.getClientRects()].every(rect =>
      rect.left >= box.left - tolerance && rect.right <= box.right + tolerance &&
      rect.top >= box.top - tolerance && rect.bottom <= box.bottom + tolerance
    );
    if (!textFits) findings.push(`Text extends outside its control: ${name}.`);
  }
  return findings;
}

async function check(browser, origin, locale, width, roomy) {
  const mode = roomy ? "Larger text" : "Default";
  const image = `${locale}-${width}-${roomy ? "larger" : "default"}.png`;
  const result = { locale, width, mode, checks: [], failures: [] };
  const context = await browser.newContext({
    viewport: { width, height: 820 },
    isMobile: true,
    hasTouch: true,
    serviceWorkers: "block",
  });
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await context.route("**/*", route =>
    new URL(route.request().url()).origin === origin ? route.continue() : route.abort()
  );

  const planner = page.locator("#planner");
  const roomyControl = page.locator("#roomy");
  const { title, step } = samples[locale];
  const task = page.getByRole("checkbox", { name: step, exact: true });

  try {
    const response = await page.goto(`${origin}/${locale}/#school`, { waitUntil: "load" });
    assert(response?.ok(), "The language edition could not be opened.");
    assert.equal(await page.locator("html").getAttribute("lang"), locale, "Wrong language edition.");
    await planner.waitFor({ state: "visible" });

    const initialSize = await planner.evaluate(element => Number.parseFloat(getComputedStyle(element).fontSize));
    if (roomy) {
      const menu = page.locator("#menu-toggle");
      const openMenu = !(await roomyControl.isVisible());
      if (openMenu) await menu.click();
      await roomyControl.click();
      if (openMenu) await menu.click();
    }
    assert.equal(await roomyControl.getAttribute("aria-pressed"), String(roomy), "Wrong reading mode.");
    const expectedSize = await planner.evaluate(element => Number.parseFloat(getComputedStyle(element).fontSize));
    if (roomy) assert(expectedSize > initialSize, "The larger-text control did not enlarge the planner text.");
    result.checks.push(`Planner opened at ${expectedSize.toFixed(1)} px text size.`);

    await planner.locator("#assignment").fill(title);
    await planner.locator("#planForm").getByRole("button").click();
    await planner.getByRole("heading", { name: title, exact: true }).waitFor({ state: "visible" });
    await planner.locator("#step").fill(step);
    await planner.locator("#stepForm").getByRole("button").click();
    await task.check();
    assert(await task.isChecked(), "The added step could not be checked off.");
    result.checks.push("Created a checklist, added a step, and marked it done.");

    const layoutFindings = await page.evaluate(inspectPlanner);
    result.failures.push(...layoutFindings);
    if (!layoutFindings.length) result.checks.push("The page fits and the planner and mobile navigation controls fit their boxes.");

    await planner.screenshot({ path: join(report, image), animations: "disabled" });
    result.image = image;

    await page.reload({ waitUntil: "load" });
    await task.waitFor({ state: "visible" });
    assert(await task.isChecked(), "The completed step was lost after reload.");
    assert.equal(await roomyControl.getAttribute("aria-pressed"), String(roomy), "Reading mode was lost after reload.");
    result.checks.push("The new step, completion state, and reading mode survived a reload.");
  } catch (error) {
    result.failures.push(error.message.split("\n")[0]);
    if (!result.image) {
      const shot = await page.screenshot({ path: join(report, image), timeout: 3000 }).catch(() => null);
      if (shot) result.image = image;
    }
  } finally {
    result.failures.push(...new Set(errors.map(error => `Page error: ${error}`)));
    await context.close();
  }
  return result;
}

function escape(value) {
  return String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}

function render(results) {
  const success = results.filter(result => !result.failures.length).length;
  const list = items => `<ul>${items.map(item => `<li>${escape(item)}</li>`).join("")}</ul>`;
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>DysKids planner readability check</title>
<style>
*{box-sizing:border-box}body{background:#f4f7f3;color:#172e27;font:1rem/1.55 system-ui,sans-serif;margin:0;padding:1rem}
main{max-width:74rem;margin:auto}h1{margin-bottom:.3rem}h2{font-size:1.2rem;margin:0}
.results{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,20rem),1fr));gap:1rem}
article{background:white;border:1px solid #d4e4d9;border-radius:12px;padding:1rem;min-width:0}
img{display:block;max-width:100%;height:auto;margin-top:1rem;border:1px solid #d4e4d9}
ul{padding-left:1.3rem}.fail{color:#8c251d;overflow-wrap:anywhere}
</style></head><body><main>
<h1>DysKids planner readability check</h1>
<p><strong>${success} of ${results.length} cases passed.</strong> The check uses fictional homework in a fresh Chromium session at phone widths. It checks the planner workflow and layout.</p>
<div class="results">${results.map(result => {
  const title = `${result.locale.toUpperCase()} · ${result.width} px · ${result.mode}`;
  return `<article><h2>${escape(title)}</h2>
<p class="${result.failures.length ? "fail" : "pass"}"><strong>${result.failures.length ? "Failed" : "Passed"}</strong></p>
${result.failures.length ? list(result.failures) : ""}${list(result.checks)}
${result.image ? `<img src="${result.image}" alt="Planner screenshot for ${escape(title)}" loading="lazy">` : ""}
</article>`;
}).join("\n")}</div>
</main></body></html>`;
}

async function main() {
  await mkdir(report, { recursive: true });
  const server = localServer();
  let browser;
  try {
    server.listen(0, "127.0.0.1");
    await once(server, "listening");
    const origin = `http://127.0.0.1:${server.address().port}`;
    browser = await chromium.launch();
    const results = [];
    for (const locale of Object.keys(samples)) {
      for (const width of widths) {
        for (const roomy of [false, true]) {
          results.push(await check(browser, origin, locale, width, roomy));
        }
      }
    }
    const failures = results.filter(result => result.failures.length);
    await writeFile(join(report, "index.html"), render(results));
    console.log(`${results.length - failures.length}/${results.length} planner checks passed. Report: ${report}/index.html`);
    for (const failure of failures) {
      console.error(`${failure.locale} ${failure.width}px ${failure.mode}: ${failure.failures.join(" ")}`);
    }
    if (failures.length) process.exitCode = 1;
  } finally {
    await browser?.close();
    server.close();
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
