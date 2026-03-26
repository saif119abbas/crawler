import ConcurrentCrawler from "./ConcurrentCrawler";
export  function normalizeURL(url:string):string
{
    const urlObj=new URL(url)
    const normalized =
    urlObj.hostname +
    urlObj.pathname.replace(/\/$/, "");
    return normalized
}
export async function crawlSiteAsync(baseURL: string, maxConcurrency: number = 3, maxPages:number) {
    const crawler = new ConcurrentCrawler(baseURL, maxConcurrency,maxPages);
    const pages=await crawler.crawl()
    console.log("Finished crawling.");
    const firstPage = Object.values(pages)[0];
    if (firstPage) 
    {
      console.log(`First page record: ${firstPage["url"]} - ${firstPage["heading"]}`,);
    }
    return pages;
}

