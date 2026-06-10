export type ListingStatus = 'sold' | 'active';

export type ProductRow = {
  id: number;
  keyword: string;
  title: string;
  price: number;
  imageUrl: string;
  soldAt: string | null;
  listedAt: string | null;
  shippingMethod: string;
  category: string;
  status: ListingStatus;
  sourceUrl: string;
  collectedAt: string;
};

export type ProductInsight = {
  productKey: string;
  title: string;
  imageUrl: string;
  category: string;
  shippingMethod: string;
  soldCount: number;
  activeCount: number;
  salesRate: number;
  averagePrice: number;
  estimatedProfit: number;
  profitRate: number;
  trendRate: number;
  recommendationScore: number;
  competitionScore: number;
  reason: string;
};

export type Settings = {
  collectionHour: string;
  collectionKeywords: string;
  minProfitRate: number;
  minSalesRate: number;
  notificationsEnabled: boolean;
};
