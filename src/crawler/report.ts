import { ExtractedPageData } from "./types";
import * as fs from 'fs';
import * as path from 'path';

export function writeJSONReport(
  pageData: Record<string, ExtractedPageData>,
  filename = "report.json",
): void
{
  const sorted = Object.values(pageData).sort((a, b) => a.url.localeCompare(b.url))
  const reportData=JSON.stringify(sorted, null, 2)
  const reposrtPath=path.resolve(process.cwd(), filename)
  fs.writeFileSync(reposrtPath, reportData); 
}