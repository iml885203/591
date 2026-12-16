#!/usr/bin/env bun

/**
 * Ask the crawler API to crawl CRAWL_URL once, or every hour with --every-hour.
 * New listings are sent to Discord only when DISCORD_WEBHOOK_URL is set.
 */

const HOUR = 60 * 60 * 1000;
const api = process.env.API_URL || 'http://127.0.0.1:3000';

async function crawl(): Promise<boolean> {
  const url = process.env.CRAWL_URL;
  if (!url) {
    console.error('CRAWL_URL is not set');
    return false;
  }
  try {
    const response = await fetch(`${api}/crawl`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-api-key': process.env.API_KEY || '' },
      body: JSON.stringify({ url, notifyMode: 'all' }),
      signal: AbortSignal.timeout(10 * 60 * 1000)
    });
    const result: any = await response.json();
    if (!response.ok || !result.success) {
      console.error(`Crawl failed (${response.status}): ${result.message}`);
      return false;
    }
    const { rentalsFound, newRentals } = result.data;
    console.log(`${new Date().toISOString()} found ${rentalsFound}, new ${newRentals}`);
    if (rentalsFound === 0) console.warn('No listings found: the filters may be too narrow, or the 591 page changed');
    return true;
  } catch (error) {
    console.error(`Crawl failed: ${error instanceof Error ? error.message : String(error)}`);
    return false;
  }
}

if (process.argv.includes('--every-hour')) {
  while (true) {
    await crawl();
    await Bun.sleep(HOUR);
  }
} else {
  process.exit((await crawl()) ? 0 : 1);
}

export {};
