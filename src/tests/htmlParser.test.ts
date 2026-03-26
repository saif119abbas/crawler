import { describe, test, expect } from "vitest";
import { getHeadingFromHTML, getFirstParagraphFromHTML,getURLsFromHTML,extractPageData} from "../utils/htmlParser";

describe("getHeadingFromHTML", () => {

  test("returns h1 text when h1 exists", () => {
    const html = `
      <html><body>
        <h1>Main Title</h1>
        <h2>Subtitle</h2>
      </body></html>
    `;

    expect(getHeadingFromHTML(html)).toBe("Main Title");
  });

  test("returns h2 text when h1 does not exist", () => {
    const html = `
      <html><body>
        <h2>Fallback Title</h2>
      </body></html>
    `;

    expect(getHeadingFromHTML(html)).toBe("Fallback Title");
  });

  test("returns empty string when no heading exists", () => {
    const html = `
      <html><body>
        <p>No headings here</p>
      </body></html>
    `;

    expect(getHeadingFromHTML(html)).toBe("");
  });

  test("h1 has priority even if h2 appears first", () => {
    const html = `
      <html><body>
        <h2>Subtitle</h2>
        <h1>Actual Title</h1>
      </body></html>
    `;

    expect(getHeadingFromHTML(html)).toBe("Actual Title");
  });

});


describe("getFirstParagraphFromHTML", () => {

  test("returns paragraph text when one paragraph exists", () => {
    const html = `
      <html><body>
        <p>This is the first paragraph</p>
      </body></html>
    `;

    expect(getFirstParagraphFromHTML(html))
      .toBe("This is the first paragraph");
  });

  test("returns first paragraph when multiple paragraphs exist", () => {
    const html = `
      <html><body>
        <p>First paragraph</p>
        <p>Second paragraph</p>
      </body></html>
    `;

    expect(getFirstParagraphFromHTML(html))
      .toBe("First paragraph");
  });

  test("returns empty string when no paragraph exists", () => {
    const html = `
      <html><body>
        <div>No paragraph here</div>
      </body></html>
    `;

    expect(getFirstParagraphFromHTML(html)).toBe("");
  });

  test("prioritizes paragraph inside main", () => {
    const html = `
      <html><body>
        <p>Outside paragraph.</p>
        <main>
          <p>Main paragraph.</p>
        </main>
      </body></html>
    `;

    expect(getFirstParagraphFromHTML(html))
      .toBe("Main paragraph.");
  });

});


describe("getURLsFromHTML", () => {

  test("finds all absolute URLs in HTML", () => {
    const html = `
      <html>
        <body>
          <a href="https://example.com/page1">Page 1</a>
          <a href="https://example.com/page2">Page 2</a>
        </body>
      </html>
    `;
    const baseURL = "https://example.com";
    const expected = [
      "https://example.com/page1",
      "https://example.com/page2"
    ];
    const actual = getURLsFromHTML(html, baseURL);
    expect(actual).toEqual(expected);
  });

  test("converts relative URLs to absolute using baseURL", () => {
    const html = `
      <html>
        <body>
          <a href="/page1">Page 1</a>
          <a href="/page2">Page 2</a>
        </body>
      </html>
    `;
    const baseURL = "https://example.com";
    const expected = [
      "https://example.com/page1",
      "https://example.com/page2"
    ];
    const actual = getURLsFromHTML(html, baseURL);
    expect(actual).toEqual(expected);
  });

  test("finds mix of relative and absolute URLs", () => {
    const html = `
      <html>
        <body>
          <a href="/page1">Page 1</a>
          <a href="https://example.com/page2">Page 2</a>
        </body>
      </html>
    `;
    const baseURL = "https://example.com";
    const expected = [
      "https://example.com/page1",
      "https://example.com/page2"
    ];
    const actual = getURLsFromHTML(html, baseURL);
    expect(actual).toEqual(expected);
  });

  test("returns empty array if no <a> tags exist", () => {
    const html = `
      <html>
        <body>
          <p>No links here</p>
        </body>
      </html>
    `;
    const baseURL = "https://example.com";
    const actual = getURLsFromHTML(html, baseURL);
    expect(actual).toEqual([]);
  });

  test("ignores <a> tags without href attribute", () => {
    const html = `
      <html>
        <body>
          <a>Empty link</a>
          <a href="/page1">Page 1</a>
        </body>
      </html>
    `;
    const baseURL = "https://example.com";
    const expected = ["https://example.com/page1"];
    const actual = getURLsFromHTML(html, baseURL);
    expect(actual).toEqual(expected);
  });

  test("converts relative image src to absolute URL", () => {
    const html = `
      <html>
        <body>
          <img src="/logo.png" alt="Logo" />
        </body>
      </html>
    `;
    const baseURL = "https://example.com";
    const expected = ["https://example.com/logo.png"];
    const actual = getURLsFromHTML(html, baseURL);
    expect(actual).toEqual(expected);
  });

  test("finds mix of links and images, converts relative URLs to absolute", () => {
    const html = `
      <html>
        <body>
          <a href="/page1">Page 1</a>
          <a href="https://example.com/page2">Page 2</a>
          <img src="/logo.png" alt="Logo" />
          <img src="https://example.com/banner.png" />
        </body>
      </html>
    `;
    const baseURL = "https://example.com";
    const expected = [
      "https://example.com/page1",
      "https://example.com/page2",
      "https://example.com/logo.png",
      "https://example.com/banner.png"
    ];
    const actual = getURLsFromHTML(html, baseURL);
    expect(actual).toEqual(expected);
  });

  test("getURLsFromHTML absolute link example", () => {
    const inputURL = "https://crawler-test.com";
    const inputBody = `<html><body><a href="/path/one"><span>Boot.dev</span></a></body></html>`;
    const expected = ["https://crawler-test.com/path/one"];
    const actual = getURLsFromHTML(inputBody, inputURL);
    expect(actual).toEqual(expected);
  });

});
describe("extractPageData", () => {

  test("extractPageData basic", () => {
    const inputURL = "https://crawler-test.com";
    const inputBody = `
      <html><body>
        <h1>Test Title</h1>
        <p>This is the first paragraph.</p>
        <a href="/link1">Link 1</a>
        <img src="/image1.jpg" alt="Image 1">
      </body></html>
    `;

    const actual = extractPageData(inputBody, inputURL);
    const expected = {
      url: "https://crawler-test.com",
      heading: "Test Title",
      first_paragraph: "This is the first paragraph.",
      outgoing_links: ["https://crawler-test.com/link1"],
      image_urls: ["https://crawler-test.com/image1.jpg"],
    };

    expect(actual).toEqual(expected);
  });

  test("extractPageData with multiple links and images", () => {
    const inputURL = "https://example.com";
    const inputBody = `
      <html><body>
        <h2>Page Heading</h2>
        <p>Intro paragraph</p>
        <a href="/link1">Link 1</a>
        <a href="https://example.com/link2">Link 2</a>
        <img src="/img1.png">
        <img src="https://example.com/img2.jpg">
      </body></html>
    `;

    const actual = extractPageData(inputBody, inputURL);
    const expected = {
      url: "https://example.com",
      heading: "Page Heading",
      first_paragraph: "Intro paragraph",
      outgoing_links: [
        "https://example.com/link1",
        "https://example.com/link2"
      ],
      image_urls: [
        "https://example.com/img1.png",
        "https://example.com/img2.jpg"
      ],
    };

    expect(actual).toEqual(expected);
  });

  test("extractPageData fallback to empty if no heading/paragraph/links/images", () => {
    const inputURL = "https://example.com";
    const inputBody = `
      <html><body>
        <div>No data here</div>
      </body></html>
    `;

    const actual = extractPageData(inputBody, inputURL);
    const expected = {
      url: "https://example.com",
      heading: "",
      first_paragraph: "",
      outgoing_links: [],
      image_urls: [],
    };

    expect(actual).toEqual(expected);
  });

  test("extractPageData handles relative links and images correctly", () => {
    const inputURL = "https://example.com";
    const inputBody = `
      <html><body>
        <h1>Heading</h1>
        <p>Paragraph</p>
        <a href="/relative-link">Relative Link</a>
        <img src="/relative-image.jpg">
      </body></html>
    `;

    const actual = extractPageData(inputBody, inputURL);
    const expected = {
      url: "https://example.com",
      heading: "Heading",
      first_paragraph: "Paragraph",
      outgoing_links: ["https://example.com/relative-link"],
      image_urls: ["https://example.com/relative-image.jpg"],
    };

    expect(actual).toEqual(expected);
  });

});


