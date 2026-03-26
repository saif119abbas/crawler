import { JSDOM } from "jsdom";
import { ExtractedPageData } from "../crawler/types";
function getDocumentHTML(html:string):Document
{
    const dom = new JSDOM(html);
    return dom.window.document;
}
export function getHeadingFromHTML(html: string): string {
     const document =  getDocumentHTML(html)
    const h1 = document.querySelector("h1");
    if (h1) {
        return h1.textContent?.trim() ?? "";
    }

    const h2 = document.querySelector("h2");
    return h2?.textContent?.trim() ?? "";
}
export function getFirstParagraphFromHTML(html: string): string {
     const document =  getDocumentHTML(html)

    const mainParagraph = document.querySelector("main p");
    if (mainParagraph) {
        return mainParagraph.textContent?.trim() ?? "";
    }

    const firstParagraph = document.querySelector("p");
    return firstParagraph?.textContent?.trim() ?? "";
}
export function getURLsFromHTML(html: string, baseURL: string): string[]
{
    const document =  getDocumentHTML(html)
    const links=Array.from(document.querySelectorAll("a"))
    const images=Array.from(document.querySelectorAll("img"))
    const linkHrefs =links.map(link=>link.getAttribute("href"))
                .filter((href): href is string => href !== null && href !== "");
    const imageSrcs=images.map((img)=>img.getAttribute("src"))    
            .filter((src): src is string => src !== null && src !== "");
    
    const allUrls = [...linkHrefs, ...imageSrcs];

    const urls = allUrls.map(url => {
        try {
            return new URL(url, baseURL).href;
        } catch {
            return null;
        }
    }).filter((url): url is string => url !== null);
    
    return urls
}

export function extractPageData(html: string, pageURL: string): ExtractedPageData {
  const heading = getHeadingFromHTML(html);
  const first_paragraph = getFirstParagraphFromHTML(html);
  const allUrls = getURLsFromHTML(html, pageURL);
  const outgoing_links = allUrls.filter(url => !/\.(jpg|jpeg|png|gif|svg)$/i.test(url));
  const image_urls = allUrls.filter(url => /\.(jpg|jpeg|png|gif|svg)$/i.test(url));

  return {
    url: pageURL,
    heading,
    first_paragraph,
    outgoing_links,
    image_urls,
  };
}
