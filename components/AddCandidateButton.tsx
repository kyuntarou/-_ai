'use client';

import type { ProductInsight } from '@/lib/types';

export function AddCandidateButton({ item }: { item: ProductInsight }) {
  async function add() {
    await fetch('/api/candidates', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ productKey: item.productKey, title: item.title, imageUrl: item.imageUrl, targetPrice: item.averagePrice, memo: item.reason })
    });
    alert('仕入れ候補へ追加しました');
  }
  return <button onClick={add} className="btn-primary flex-1">候補へ追加</button>;
}
