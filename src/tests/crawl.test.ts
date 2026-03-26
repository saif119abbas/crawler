import { describe, test, expect, vi, beforeEach } from "vitest";
import {normalizeURL,crawlSiteAsync} from "../crawler/crawl";

describe("normalizeURL", () => {

  test("normalizes https://www.boot.dev/blog/path/", () => {
    const input = "https://www.boot.dev/blog/path/";
    const expected = "www.boot.dev/blog/path";
    const actual = normalizeURL(input);
    expect(actual).toBe(expected);
  });

  test("normalizes https://www.boot.dev/blog/path", () => {
    const input = "https://www.boot.dev/blog/path";
    const expected = "www.boot.dev/blog/path";
    const actual = normalizeURL(input);
    expect(actual).toBe(expected);
  });

  test("normalizes http://www.boot.dev/blog/path/", () => {
    const input = "http://www.boot.dev/blog/path/";
    const expected = "www.boot.dev/blog/path";
    const actual = normalizeURL(input);
    expect(actual).toBe(expected);
  });

  test("normalizes http://www.boot.dev/blog/path", () => {
    const input = "http://www.boot.dev/blog/path";
    const expected = "www.boot.dev/blog/path";
    const actual = normalizeURL(input);
    expect(actual).toBe(expected);
  });

});


describe("crawlSiteAsync", () => {

  beforeEach(() => {vi.restoreAllMocks();});
  test("should crawl site and return pages object", async () => {
    const pages =await crawlSiteAsync("https://crawler-test.com",2,10);
    expect(pages).toBeDefined();
    expect(Object.keys(pages).length).toBeGreaterThan(0);

  });
  test("each page should contain url and heading", async () => {
    const pages =await crawlSiteAsync("https://crawler-test.com",2,10);
    const firstPage = Object.values(pages)[0] as any;
    expect(firstPage.url).toBeDefined();
    expect(firstPage.heading).toBeDefined();
  });

  test("should not exceed maxPages", async () => {
    const maxPages = 5;
    const pages =await crawlSiteAsync("https://crawler-test.com",3,maxPages);
    expect(Object.keys(pages).length).toBeLessThanOrEqual(maxPages);
  });



  test("should work with higher concurrency", async () => {
    const pages =await crawlSiteAsync("https://crawler-test.com",5,15);
    expect(Object.keys(pages).length).toBeGreaterThan(0);
  });


  test("should log first page info", async () => {
    const consoleSpy =vi.spyOn(console, "log");
    await crawlSiteAsync("https://crawler-test.com",2,5);
    expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining("Finished crawling."));
    expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining("First page record:"));
  });

});

