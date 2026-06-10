import Image from 'next/image';
import Link from 'next/link';
import type { ProductInsight } from '@/lib/types';
import { AddCandidateButton } from './AddCandidateButton';

export function StatCard({ label, value, sub }: { label: string; value: string; sub: string }) {
  return <div className="card p-5"><div className="text-xs font-semibold text-slate-500">{label}</div><div className="mt-2 text-2xl font-black">{value}</div><div className="mt-1 text-xs text-emerald-600">{sub}</div></div>;
}

export function ProductCard({ item, action }: { item: ProductInsight; action?: boolean }) {
  return <div className="card overflow-hidden p-4">
    <div className="flex gap-3">
      <Image src={item.imageUrl || 'https://picsum.photos/seed/fallback/320/320'} alt={item.title} width={84} height={84} className="h-20 w-20 rounded-2xl object-cover" />
      <div className="min-w-0 flex-1">
        <h3 className="truncate text-sm font-bold">{item.title}</h3>
        <div className="mt-2 grid grid-cols-2 gap-2 text-xs text-slate-600">
          <span>利益予想 <b className="text-emerald-600">¥{item.estimatedProfit.toLocaleString()}</b></span>
          <span>販売率 <b>{item.salesRate}</b></span>
          <span>出品数 <b>{item.activeCount}</b></span>
          <span>おすすめ <b className="text-amber-500">{item.recommendationScore}</b></span>
        </div>
      </div>
    </div>
    <p className="mt-3 line-clamp-2 text-xs text-slate-500">{item.reason}</p>
    <div className="mt-4 flex gap-2">
      <Link className="btn-soft flex-1 text-center" href={`/products/${encodeURIComponent(item.productKey)}`}>詳細を見る</Link>
      {action && <AddCandidateButton item={item} />}
    </div>
  </div>;
}

export function RankingTable({ items, mode }: { items: ProductInsight[]; mode: 'trend' | 'competition' | 'recommend' }) {
  return <div className="card overflow-hidden">
    <table className="w-full text-sm">
      <thead className="bg-slate-50 text-xs text-slate-500"><tr><th className="p-3 text-left">#</th><th className="p-3 text-left">商品名</th><th className="p-3 text-right">販売済み</th><th className="p-3 text-right">出品数</th><th className="p-3 text-right">指標</th></tr></thead>
      <tbody>{items.map((item, index) => <tr key={item.productKey} className="border-t border-slate-100">
        <td className="p-3 font-bold text-amber-500">{index + 1}</td><td className="p-3 font-semibold"><Link href={`/products/${encodeURIComponent(item.productKey)}`}>{item.title}</Link></td>
        <td className="p-3 text-right">{item.soldCount}</td><td className="p-3 text-right">{item.activeCount}</td>
        <td className="p-3 text-right font-bold text-rose-500">{mode === 'trend' ? `${item.trendRate}%` : mode === 'competition' ? item.competitionScore : item.recommendationScore}</td>
      </tr>)}</tbody>
    </table>
  </div>;
}
