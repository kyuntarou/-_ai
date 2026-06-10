import type { ProductInsight, ProductRow } from './types';

const POST_MINI_WORDS = ['ポストミニ', 'ゆうパケットポストミニ', 'ゆうパケットポスト'];

export function normalizeProductKey(title: string) {
  return title
    .toLowerCase()
    .replace(/[\s　]+/g, ' ')
    .replace(/[【】\[\]()（）]/g, '')
    .trim()
    .slice(0, 80);
}

export function isPostMiniFriendly(method: string) {
  return POST_MINI_WORDS.some((word) => method.includes(word));
}

export function estimateProfit(price: number, shippingMethod: string) {
  const fee = Math.round(price * 0.1);
  const shippingCost = shippingMethod.includes('ミニ') ? 180 : shippingMethod.includes('ポスト') ? 215 : 450;
  const estimatedCost = Math.round(price * 0.52);
  return Math.max(price - fee - shippingCost - estimatedCost, 0);
}

export function recommendationReason(item: ProductInsight) {
  const reasons = [];
  if (item.salesRate >= 1.5) reasons.push('販売済みが出品中より多く需要が強い');
  if (item.trendRate >= 50) reasons.push('直近30日の販売数が増加');
  if (item.profitRate >= 25) reasons.push('利益率が高い');
  if (isPostMiniFriendly(item.shippingMethod)) reasons.push('ポスト系発送で小型・低送料');
  if (reasons.length === 0) reasons.push('条件は平均的なため価格と在庫を要確認');
  return reasons.join(' / ');
}

export function aggregateInsights(rows: ProductRow[]): ProductInsight[] {
  const groups = new Map<string, ProductRow[]>();
  for (const row of rows) {
    const key = normalizeProductKey(row.title);
    groups.set(key, [...(groups.get(key) ?? []), row]);
  }

  return [...groups.entries()].map(([productKey, items]) => {
    const sold = items.filter((item) => item.status === 'sold');
    const active = items.filter((item) => item.status === 'active');
    const soldCount = sold.length;
    const activeCount = active.length;
    const averagePrice = Math.round(items.reduce((sum, item) => sum + item.price, 0) / items.length);
    const representative = items[0];
    const estimatedProfit = estimateProfit(averagePrice, representative.shippingMethod);
    const profitRate = averagePrice > 0 ? Math.round((estimatedProfit / averagePrice) * 100) : 0;
    const salesRate = Number((soldCount / Math.max(activeCount, 1)).toFixed(2));
    const now = new Date();
    const recentBorder = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const previousBorder = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);
    const recentSold = sold.filter((item) => item.soldAt && new Date(item.soldAt) >= recentBorder).length;
    const previousSold = sold.filter((item) => item.soldAt && new Date(item.soldAt) < recentBorder && new Date(item.soldAt) >= previousBorder).length;
    const trendRate = previousSold === 0 ? (recentSold > 0 ? 100 : 0) : Math.round(((recentSold - previousSold) / previousSold) * 100);
    const postMiniBonus = isPostMiniFriendly(representative.shippingMethod) ? 18 : 0;
    const recommendationScore = Math.min(100, Math.round(salesRate * 24 + profitRate + Math.max(trendRate, 0) * 0.25 + postMiniBonus));
    const competitionScore = Number((soldCount / Math.max(activeCount, 1)).toFixed(2));
    const insight: ProductInsight = {
      productKey,
      title: representative.title,
      imageUrl: representative.imageUrl,
      category: representative.category,
      shippingMethod: representative.shippingMethod,
      soldCount,
      activeCount,
      salesRate,
      averagePrice,
      estimatedProfit,
      profitRate,
      trendRate,
      recommendationScore,
      competitionScore,
      reason: ''
    };
    insight.reason = recommendationReason(insight);
    return insight;
  });
}
