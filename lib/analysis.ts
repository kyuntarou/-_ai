import { aggregateInsights } from './scoring';
import { getProducts, getSearchHistory, getSettings } from './db';

export function getInsights(keyword?: string) {
  return aggregateInsights(getProducts(keyword));
}

export function getDashboard() {
  const insights = getInsights();
  const settings = getSettings();
  const aiDiscoveries = insights
    .filter((item) => item.profitRate >= settings.minProfitRate && item.salesRate >= settings.minSalesRate)
    .sort((a, b) => b.recommendationScore - a.recommendationScore)
    .slice(0, 6);
  const trending = [...insights].sort((a, b) => b.trendRate - a.trendRate).slice(0, 6);
  const sourcing = [...insights].filter((item) => item.estimatedProfit > 0).sort((a, b) => b.recommendationScore - a.recommendationScore).slice(0, 6);
  const warnings = [...insights].filter((item) => item.activeCount > item.soldCount * 2 || item.profitRate < 15).slice(0, 6);
  const history = getSearchHistory();

  return {
    stats: {
      totalSales: insights.reduce((sum, item) => sum + item.averagePrice * item.soldCount, 0),
      estimatedProfit: insights.reduce((sum, item) => sum + item.estimatedProfit * item.soldCount, 0),
      soldItems: insights.reduce((sum, item) => sum + item.soldCount, 0),
      averageProfit: Math.round(insights.reduce((sum, item) => sum + item.estimatedProfit, 0) / Math.max(insights.length, 1)),
      relistCount: warnings.length,
      trendingCount: trending.filter((item) => item.trendRate > 0).length
    },
    aiDiscoveries,
    trending,
    sourcing,
    warnings,
    history
  };
}
