'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';

type Candidate = { id: number; title: string; imageUrl: string; targetPrice: number; memo: string; createdAt: string };

export function CandidatesClient() {
  const [items, setItems] = useState<Candidate[]>([]);
  useEffect(() => { fetch('/api/candidates').then((r) => r.json()).then(setItems); }, []);
  async function save(id: number, memo: string) {
    await fetch('/api/candidates', { method: 'PATCH', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id, memo }) });
  }
  return <div className="space-y-5"><div className="card p-5"><div className="flex items-center justify-between"><div><h1 className="text-2xl font-black">仕入れ候補リスト</h1><p className="text-sm text-slate-500">保存した商品、メモ、CSV出力を管理します。</p></div><a className="btn-primary" href="/api/export">CSV出力</a></div></div><div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{items.map((item) => <div key={item.id} className="card p-4"><div className="flex gap-3"><Image src={item.imageUrl} alt={item.title} width={72} height={72} className="rounded-2xl object-cover" /><div><h3 className="font-bold">{item.title}</h3><p className="text-sm text-slate-500">目標 ¥{item.targetPrice.toLocaleString()}</p></div></div><textarea className="input mt-3 w-full" defaultValue={item.memo} onBlur={(e) => save(item.id, e.target.value)} /></div>)}</div></div>;
}
