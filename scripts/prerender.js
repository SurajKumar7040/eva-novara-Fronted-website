import puppeteer from "puppeteer";
import products from "../src/data/products.js";
import fs from "node:fs/promises";
import path from "node:path";
import { spawn } from "node:child_process";

const BASE_URL = "http://127.0.0.1:4173";

function createProductSlug(name) {
  return name
    .toLowerCase()
    .trim()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

const previewServer = spawn(
  "npm",
  [
    "run",
    "preview",
    "--",
    "--host",
    "127.0.0.1",
    "--port",
    "4173",
    "--strictPort",
  ],
  {
    stdio: "ignore",
  }
);

let browser;

async function waitForServer() {
  for (let i = 0; i < 40; i++) {
    try {
      const response = await fetch(BASE_URL);

      if (response.ok) {
        console.log("Preview server: READY");
        return;
      }
    } catch {
      // Server is not ready yet.
    }

    await new Promise((resolve) => setTimeout(resolve, 500));
  }

  throw new Error("Preview server did not start.");
}

async function prerenderPage(page, url, outputFile, expectedTitle) {
  console.log(`\nRendering: ${url}`);

  await page.goto(url, {
    waitUntil: "networkidle2",
    timeout: 60000,
  });

  await page.waitForFunction(
    (title) => document.title === title,
    { timeout: 30000 },
    expectedTitle
  );

  await page.waitForFunction(
    () => document.querySelector("#root")?.innerText.trim().length > 0,
    { timeout: 30000 }
  );

  const html = await page.content();

  await fs.mkdir(path.dirname(outputFile), {
    recursive: true,
  });

  await fs.writeFile(outputFile, html, "utf8");

  console.log(`Saved: ${outputFile}`);
  console.log(`Title: ${expectedTitle}`);
}

async function main() {
  try {
    await waitForServer();

    browser = await puppeteer.launch({
      headless: true,
      args: ["--no-sandbox", "--disable-setuid-sandbox"],
    });

    const page = await browser.newPage();

    await page.setViewport({
      width: 1440,
      height: 1000,
    });

    // Homepage
    await prerenderPage(
      page,
      `${BASE_URL}/`,
      "dist/index.html",
      "EVA NOVARA Technologies | Smart Home Automation & IoT Products"
    );

    // All product pages
    for (const product of products) {
      const slug = createProductSlug(product.name);

      const url = `${BASE_URL}/products/${slug}`;

      const outputFile = path.join(
        "dist",
        "products",
        slug,
        "index.html"
      );

      const expectedTitle =
        `${product.name} | EVA NOVARA Technologies`;

      await prerenderPage(
        page,
        url,
        outputFile,
        expectedTitle
      );
    }

    console.log("\n================================");
    console.log("PRERENDERING COMPLETED SUCCESSFULLY");
    console.log("Homepage: 1");
    console.log(`Product Pages: ${products.length}`);
    console.log(`Total Pages: ${products.length + 1}`);
    console.log("================================\n");
  } catch (error) {
    console.error("\nPRERENDERING FAILED:");
    console.error(error);

    process.exitCode = 1;
  } finally {
    if (browser) {
      await browser.close();
    }

    previewServer.kill("SIGTERM");
  }
}

main();
