# Web Crawler (TypeScript)

A simple, concurrency-limited web crawler that visits pages starting from a base URL, extracts key content and links, and writes a JSON report of the crawl results.

## Overview

This project crawls HTML pages and extracts:

- Page URL
- First heading (`h1`, or `h2` if no `h1`)
- First paragraph (`<main> p`, or first `<p>`)
- Outgoing links
- Image URLs

The crawler respects a maximum concurrency level and a maximum number of pages to crawl. Results are printed to stdout and saved to `report.json` in the project root.

## Requirements

- Node.js `22.15.0` (see `.nvmrc`)
- npm

## Clone and Install

```bash
git clone https://github.com/saif119abbas/crawler.git
cd "Web Crawler"
npm install
```

## Run

```bash
npm run start -- <URL> <maxConcurrency> <maxPages>
```

Example:

```bash
npm run start "https://sandbox.oxylabs.io/products" 2 20
```

Notes:

- `maxConcurrency` controls how many pages are fetched in parallel.
- `maxPages` is the hard limit on how many unique pages are stored.
- If you omit the `--`, some npm versions won�t forward arguments to the script.

## Output

- The CLI prints a JSON array of page records to stdout.
- A formatted report is also written to `report.json` in the project root.

Each record looks like this:

```json
{
  "url": "example.com/",
  "heading": "Example Domain",
  "first_paragraph": "This domain is for use in illustrative examples...",
  "outgoing_links": ["https://www.iana.org/domains/example"],
  "image_urls": []
}
```

## Features (Current)

- Concurrency-limited crawling with `p-limit`.
- HTML parsing with `jsdom`.
- Extracts headings, first paragraph, outgoing links, and images.
- Writes a sorted JSON report to `report.json`.

## Planned / Extension Ideas

- Count internal vs external links per page and include the counts in the report.
- Generate a graph visualization image showing page-to-page link relationships.

## Tests

```bash
npm run test
```