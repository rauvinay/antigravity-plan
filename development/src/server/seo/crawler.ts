/**
 * WebServicers — SEO Site Crawler
 * Per 05-DATABASE-AND-API-ARCHITECTURE.md Section 3.4 (seo_audit Worker)
 *
 * Real HTTP crawler that fetches a page and extracts:
 * statusCode, title, meta description, H1, wordCount, imageCount, speedMs
 * Supports skipPaths wildcards and optional JS rendering hint.
 */

interface CrawlResult {
  statusCode: number | null;
  title: string | null;
  metaDesc: string | null;
  h1: string | null;
  wordCount: number | null;
  imageCount: number | null;
  speedMs: number | null;
  issues: Array<{ type: string; severity: string; message: string }>;
}

interface CrawlOptions {
  skipPaths?: string[]; // URL path wildcards to skip (e.g. ["/wp-admin/*", "/cart/*"])
  renderJs?: boolean;   // Hint: attempt JS rendering (no-op without headless browser)
  lighthouse?: boolean; // Hint: collect Lighthouse-style metrics (no-op without Lighthouse)
}

/**
 * Check if a URL path matches any skipPaths wildcard pattern.
 * Supports simple glob patterns like "/wp-admin/*" or "/api/*".
 */
function shouldSkipPath(url: string, skipPaths?: string[]): boolean {
  if (!skipPaths || skipPaths.length === 0) return false;
  try {
    const pathname = new URL(url).pathname;
    for (const pattern of skipPaths) {
      // Convert glob to regex: escape regex chars, then replace * with .*
      const regexStr = "^" + pattern
        .replace(/[.+^${}()|[\]\\]/g, "\\$&")
        .replace(/\*/g, ".*") + "$";
      if (new RegExp(regexStr).test(pathname)) return true;
    }
  } catch {
    // If URL parsing fails, don't skip
  }
  return false;
}

const DEFAULT_TIMEOUT_MS = 15000;
const MAX_PAGES_PER_AUDIT = 10;

/**
 * Fetch and parse a single page, returning SEO-relevant data and issues.
 */
export async function crawlPage(url: string, options: CrawlOptions = {}): Promise<CrawlResult> {
  if (shouldSkipPath(url, options.skipPaths)) {
    return {
      statusCode: null,
      title: null,
      metaDesc: null,
      h1: null,
      wordCount: null,
      imageCount: null,
      speedMs: null,
      issues: [
        {
          type: "skipped_path",
          severity: "info",
          message: `URL skipped due to skipPaths pattern: ${url}`,
        },
      ],
    };
  }

  const startTime = Date.now();
  const issues: CrawlResult["issues"] = [];

  let res: Response;
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), DEFAULT_TIMEOUT_MS);
    res = await fetch(url, { signal: controller.signal });
    clearTimeout(timeoutId);
  } catch (err) {
    return {
      statusCode: null,
      title: null,
      metaDesc: null,
      h1: null,
      wordCount: null,
      imageCount: null,
      speedMs: null,
      issues: [
        {
          type: "fetch_error",
          severity: "critical",
          message: err instanceof Error ? err.message : "Failed to fetch URL",
        },
      ],
    };
  }

  const speedMs = Date.now() - startTime;
  const statusCode = res.status;
  const html = await res.text();

  // Parse basic HTML with regex (no external DOM parser dependency for cPanel compat)
  const titleMatch = html.match(/<title[^>*]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? titleMatch[1].trim() : null;

  const metaMatch = html.match(
    /<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i
  );
  const metaDesc = metaMatch ? metaMatch[1].trim() : null;

  const h1Match = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  const h1 = h1Match ? h1Match[1].replace(/<[^>]*>/g, "").trim() : null;

  // Word count: strip tags, split on whitespace
  const textOnly = html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  const wordCount = textOnly ? textOnly.split(" ").length : 0;

  // Image count
  const imageCount = (html.match(/<img[^>]+>/gi) || []).length;

  // Build issues
  if (!title) {
    issues.push({ type: "missing_title", severity: "high", message: "Page is missing a <title> tag." });
  } else if (title.length > 60) {
    issues.push({ type: "title_too_long", severity: "medium", message: `Title is ${title.length} characters (recommended: <= 60).` });
  }

  if (!metaDesc) {
    issues.push({ type: "missing_meta_description", severity: "high", message: "Page is missing a meta description." });
  } else if (metaDesc.length > 160) {
    issues.push({ type: "meta_description_too_long", severity: "medium", message: `Meta description is ${metaDesc.length} characters (recommended: <= 160).` });
  }

  if (!h1) {
    issues.push({ type: "missing_h1", severity: "high", message: "Page is missing an <h1> heading." });
  }

  if (statusCode >= 400) {
    issues.push({ type: "http_error", severity: "critical", message: `HTTP ${statusCode} error.` });
  }

  if (speedMs > 3000) {
    issues.push({ type: "slow_load", severity: "medium", message: `Page loaded in ${speedMs}ms (recommended: < 3000ms).` });
  }

  return {
    statusCode,
    title,
    metaDesc,
    h1,
    wordCount,
    imageCount,
    speedMs,
    issues,
  };
}

/**
 * Crawl a website starting from the target URL, visiting up to MAX_PAGES_PER_AUDIT pages.
 * Returns an array of per-page results.
 */
export async function crawlSite(targetUrl: string, options: CrawlOptions = {}): Promise<CrawlResult[]> {
  const results: CrawlResult[] = [];
  const visited = new Set<string>();

  // Normalize the base URL
  let baseUrl: string;
  try {
    const parsed = new URL(targetUrl);
    baseUrl = `${parsed.protocol}//${parsed.hostname}${parsed.port ? `:${parsed.port}` : ""}`;
  } catch {
    baseUrl = targetUrl;
  }

  // Always crawl the homepage first
  const homepage = await crawlPage(targetUrl, options);
  results.push(homepage);
  visited.add(targetUrl);

  // Extract links from homepage to crawl additional pages
  let homepageHtml = "";
  try {
    const res = await fetch(targetUrl, { signal: AbortSignal.timeout(DEFAULT_TIMEOUT_MS) });
    homepageHtml = await res.text();
  } catch {
    // If we can't refetch, just return the homepage result
    return results;
  }

  // Find internal links
  const linkRegex = /<a[^>]+href=["']([^"']+)["']/gi;
  let match: RegExpExecArray | null;
  const internalLinks: string[] = [];

  while ((match = linkRegex.exec(homepageHtml)) !== null && internalLinks.length < MAX_PAGES_PER_AUDIT - 1) {
    const href = match[1];
    try {
      const resolved = new URL(href, baseUrl).href;
      if (resolved.startsWith(baseUrl) && !visited.has(resolved)) {
        internalLinks.push(resolved);
        visited.add(resolved);
      }
    } catch {
      // Skip malformed URLs
    }
  }

  // Crawl additional internal pages (concurrently but limited)
  for (const link of internalLinks.slice(0, MAX_PAGES_PER_AUDIT - 1)) {
    const page = await crawlPage(link, options);
    results.push(page);
  }

  return results;
}
