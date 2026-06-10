'use client';

import { useState } from 'react';
import type { ProductInsight } from '@/lib/types';
import { ProductCard, RankingTable } from './Cards';

export function SearchClient() {
  const [keyword, setKeyword] = useState('iPhoneケース');
  const [items, setItems] = useState<ProductInsight[]>([]);
  const [loading, setLoading] = useState(false);

  async function search(collect = false) {
    setLoading(true);
    const res = await fetch(collect ? '/api/search' : `/api/search?keyword=${encodeURIComponent(keyword)}`, {
      method: collect ? 'POST' : 'GET',
      headers: collect ? { 'content-type': 'application/json' } : undefined,
      body: collect ? JSON.stringify({ keyword, collect: true }) : undefined
    });
    const json = await res.json();
    setItems(json.insights);
    setLoading(false);
  }

  return <div className="space-y-5">
    <section className="card p-5">
      <h1 className="text-2xl font-black">リサーチ検索</h1>
      <div className="mt-4 grid gap-3 md:grid-cols-[1fr_auto_auto]">
        <input className="input" value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="例）iPhoneケース、イヤホン" />
        <button className="btn-primary" onClick={() => search(false)} disabled={loading}>{loading ? '検索中...' : 'DB検索'}</button>
        <button className="btn-soft" onClick={() => search(true)} disabled={loading}>Playwright収集</button>
      </div>
      <p className="mt-2 text-xs text-slate-500">まずはDB検索でサンプルデータを確認できます。収集はブラウザ自動操作で実行されます。</p>
    </section>
    {items.length > 0 && <><RankingTable items={items} mode="recommend" /><div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{items.map((item) => <ProductCard key={item.productKey} item={item} action />)}</div></>}
  </div>;
}
