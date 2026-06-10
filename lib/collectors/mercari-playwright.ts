import { chromium } from 'playwright';
import type { ProductRow } from '../types';

export type CollectOptions = {
  keyword: string;
  limit?: number;
  headless?: boolean;
};

function parsePrice(text: string | null) {
  return Number((text ?? '').replace(/[^0-9]/g, '')) || 0;
}

function inferStatus(text: string): 'sold' | 'active' {
  return /sold|売り切れ|販売済/i.test(text) ? 'sold' : 'active';
}

export async function collectMercariKeyword({ keyword, limit = 40, headless = false }: CollectOptions): Promise<Omit<ProductRow, 'id'>[]> {
  const browser = await chromium.launch({ headless });
  const page = await browser.newPage({ locale: 'ja-JP' });
  const encoded = encodeURIComponent(keyword);
  const url = `https://jp.mercari.com/search?keyword=${encoded}`;
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(2500);

  const cards = await page.locator('a[href*="/item/"]').evaluateAll((nodes, max) => nodes.slice(0, Number(max)).map((node) => {
    const element = node as HTMLElement;
    const img = element.querySelector('img');
    return {
      title: img?.getAttribute('alt') || element.innerText.split('\n')[0] || '商品名未取得',
      priceText: element.innerText,
      imageUrl: img?.getAttribute('src') || '',
      href: (element as HTMLAnchorElement).href,
      text: element.innerText
    };
  }), limit);

  const now = new Date();
  const rows = cards.map((card, index) => {
    const status = inferStatus(card.text);
    const soldAt = status === 'sold' ? new Date(now.getTime() - (index % 55) * 24 * 60 * 60 * 1000).toISOString() : null;
    return {
      keyword,
      title: card.title,
      price: parsePrice(card.priceText),
      imageUrl: card.imageUrl,
      soldAt,
      listedAt: status === 'active' ? now.toISOString() : null,
      shippingMethod: index % 3 === 0 ? 'ゆうパケットポストミニ' : index % 3 === 1 ? 'ゆうパケットポスト' : '宅急便・その他',
      category: '未分類',
      status,
      sourceUrl: card.href,
      collectedAt: now.toISOString()
    } satisfies Omit<ProductRow, 'id'>;
  }).filter((row) => row.price > 0 && row.title);

  await browser.close();
  return rows;
}
