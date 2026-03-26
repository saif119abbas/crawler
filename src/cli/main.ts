import { crawlSiteAsync } from "../crawler/crawl";
import { writeJSONReport } from "../crawler/report";

export default async function main() {
  try {
    const args = process.argv.slice(2);
    if (args.length !== 3) {
      console.error("Error: You must provide these arguments:  <URL> <maxConcurrency> <maxPages> ");
      process.exitCode = 1;
      return;
    }
    const [baseURL,maxConcurrency,maxPages] = args;
    console.log(`Starting crawler at ${baseURL}`);
    const pages = await crawlSiteAsync(baseURL,Number(maxConcurrency),Number(maxPages));
    if (!pages) {
      process.exitCode = 1;
      return;
    }
    await new Promise<void>((resolve, reject) => {
      process.stdout.write(JSON.stringify(pages, null, 2) + "\n", (err) => {
        if (err) reject(err);
        else resolve();
      });
    });
    writeJSONReport(pages, "report.json")

  } catch (err) {
    console.error("Unexpected error:", err);
    process.exitCode = 1;
  }
}

if (require.main === module) {
  main();
}
