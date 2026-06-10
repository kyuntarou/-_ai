import { getProducts, insertProducts } from '../lib/db';
import type { ProductRow } from '../lib/types';

const names = [
  ['iPhone15ケース クリア', 1280, 'スマホ・タブレット・パソコン', 'ゆうパケットポストミニ'],
  ['イヤホンケース AirPods用', 980, '家電・スマホ・カメラ', 'ゆうパケットポスト'],
  ['ペットブラシ 猫用', 1180, 'ペット用品', 'ゆうパケットポストミニ'],
  ['スマホリング シルバー', 780, 'スマホアクセサリー', 'ゆうパケットポストミニ'],
  ['モバイルバッテリー 10000mAh', 1580, 'スマホアクセサリー', '宅急便・その他'],
  ['USB Type-C ケーブル', 680, 'スマホアクセサリー', 'ゆうパケットポスト']
] as const;

function makeRows(): Omit<ProductRow, 'id'>[] {
  const now = new Date();
  const rows: Omit<ProductRow, 'id'>[] = [];
  names.forEach(([title, basePrice, category, shippingMethod], productIndex) => {
    const soldTotal = [124, 98, 87, 76, 65, 62][productIndex];
    const activeTotal = [18, 22, 19, 21, 35, 24][productIndex];
    for (let i = 0; i < soldTotal; i += 1) {
      rows.push({
        keyword: title.split(' ')[0],
        title,
        price: basePrice + ((i % 5) - 2) * 40,
        imageUrl: `https://picsum.photos/seed/mercari-${productIndex}/320/320`,
        soldAt: new Date(now.getTime() - (i % 70) * 24 * 60 * 60 * 1000).toISOString(),
        listedAt: null,
        shippingMethod,
        category,
        status: 'sold',
        sourceUrl: 'https://jp.mercari.com/',
        collectedAt: now.toISOString()
      });
    }
    for (let i = 0; i < activeTotal; i += 1) {
      rows.push({
        keyword: title.split(' ')[0],
        title,
        price: basePrice + ((i % 4) - 1) * 50,
        imageUrl: `https://picsum.photos/seed/mercari-${productIndex}/320/320`,
        soldAt: null,
        listedAt: new Date(now.getTime() - (i % 12) * 24 * 60 * 60 * 1000).toISOString(),
        shippingMethod,
        category,
        status: 'active',
        sourceUrl: 'https://jp.mercari.com/',
        collectedAt: now.toISOString()
      });
    }
  });
  return rows;
}

if (getProducts().length === 0) {
  insertProducts(makeRows());
  console.log('サンプルデータを投入しました');
} else {
  console.log('既存データがあるためスキップしました');
}
