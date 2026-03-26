import pLimit from "p-limit";
import { normalizeURL } from "./crawl";
import {  extractPageData } from "../utils/htmlParser";
import { ExtractedPageData } from "./types";

export default class ConcurrentCrawler {

  baseURL: string;
 pages: Record<string, ExtractedPageData>;
  limit: ReturnType<typeof pLimit>;

  maxPages: number;
  shouldStop: boolean;
  allTasks: Set<Promise<void>>;

  constructor(
    baseURL: string,
    maxConcurrency: number = 3,
    maxPages: number = 50
  ) {

    this.baseURL = baseURL;

    this.pages = {};

    this.limit = pLimit(maxConcurrency);

    this.maxPages = maxPages;

    this.shouldStop = false;

    this.allTasks = new Set();
  }
private addPageVisit(normalizedURL: string): boolean {
  if (this.shouldStop) {
    return false;
  }
  if (this.pages[normalizedURL]) {
    return false;
  }
  if (Object.keys(this.pages).length >= this.maxPages) {

    this.shouldStop = true;

    process.stdout.write(
      "Reached maximum number of pages to crawl.\n"
    );

    return false;
  }

  this.pages[normalizedURL] = {
    url: normalizedURL,
    heading: "",
    first_paragraph: "",
    outgoing_links: [],
    image_urls: [],
  };
  return true;
}


  private async getHTML(url: string): Promise<string | undefined> {

    try {

      return await this.limit(async () => {

        const response = await fetch(url, {

          method: "GET",

          headers: {

            "User-Agent":
              "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",

            "Accept": "text/html",

          },

        });

        if (response.status >= 400) {

          console.error(`HTTP ${response.status} for ${url}`);

          return;

        }

        const contentType =
          response.headers.get("content-type");

        if (!contentType?.includes("text/html")) {

          return;

        }

        return await response.text();

      });

    }

    catch (err) {

      console.error(`Fetch error ${url}`, err);

    }

  }

  private async crawlPage(currentURL: string): Promise<void> {
    if (this.shouldStop) {

      return;

    }
    const normalizedURL =
      normalizeURL(currentURL);

    const isNewPage =this.addPageVisit(normalizedURL);

    if (!isNewPage) {

      return;

    }

    console.log("crawling", currentURL);

    const html =
      await this.getHTML(currentURL);

    if (!html) {

      return;

    }

   const data:ExtractedPageData = extractPageData(html, currentURL);
   this.pages[normalizedURL] =data;
    for (const url of data.outgoing_links) {

      if (this.shouldStop) {

        break;

      }

      const task =
        this.crawlPage(url)
          .finally(() => {
            this.allTasks.delete(task);
          });

      this.allTasks.add(task);
    }

  }

  public async crawl(): Promise<Record<string, ExtractedPageData>> 
  {
    const firstTask =this.crawlPage(this.baseURL);
    this.allTasks.add(firstTask);
    await Promise.all(this.allTasks);
    return this.pages;

  }

}
