import Image from 'next/image';
import { notFound } from 'next/navigation';
import { getInsights } from '@/lib/analysis';
import { AddCandidateButton } from '@/components/AddCandidateButton';

export default function ProductDetailPage({ params }: { params: { id: string } }) {
  const key = decodeURIComponent(params.id);
  const item = getInsights().find((candidate) => candidate.productKey === key);
  if (!item) notFound();
  const sales = [10, 14, 18, 25, Math.max(31, item.soldCount)];
  const prices = [item.averagePrice - 120, item.averagePrice - 60, item.averagePrice, item.averagePrice + 40, item.averagePrice + 20];
  return <div className="space-y-5">
    <section className="card p-5"><div className="grid gap-5 lg:grid-cols-[220px_1fr_260px]">
      <Image src={item.imageUrl} alt={item.title} width={220} height={220} className="rounded-3xl object-cover" />
      <div><h1 className="text-2xl font-black">{item.title}</h1><div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
        <Metric label="販売数" value={`${item.soldCount}件`} /><Metric label="平均価格" value={`¥${item.averagePrice.toLocaleString()}`} /><Metric label="平均利益" value={`¥${item.estimatedProfit.toLocaleString()}`} /><Metric label="利益率" value={`${item.profitRate}%`} />
      </div><dl className="mt-5 grid gap-2 text-sm"><Info label="カテゴリ" value={item.category} /><Info label="発送方法" value={item.shippingMethod} /><Info label="出品数" value={`${item.activeCount}件`} /><Info label="おすすめ理由" value={item.reason} /></dl></div>
      <div className="rounded-2xl bg-rose-50 p-4"><div className="text-sm font-bold text-rose-600">おすすめ度</div><div className="mt-3 text-4xl font-black text-rose-500">{item.recommendationScore}</div><div className="mt-4 flex"><AddCandidateButton item={item} /></div></div>
    </div></section>
    <section className="grid gap-4 lg:grid-cols-4">
      <MiniChart title="販売推移" data={sales} suffix="件" />
      <MiniChart title="価格推移" data={prices} suffix="円" />
      <MiniChart title="出品数推移" data={[item.activeCount + 6, item.activeCount + 3, item.activeCount + 1, item.activeCount, item.activeCount]} suffix="件" />
      <div className="card p-5"><h2 className="font-bold">発送方法比率</h2><div className="mt-6 h-28 rounded-full bg-[conic-gradient(#2563eb_0_70%,#22c55e_70%_90%,#f59e0b_90%_100%)]" /><p className="mt-3 text-sm text-slate-500">{item.shippingMethod} が中心</p></div>
    </section>
  </div>;
}
function Metric({ label, value }: { label: string; value: string }) { return <div className="rounded-2xl bg-slate-50 p-4"><div className="text-xs text-slate-500">{label}</div><div className="mt-1 text-xl font-black">{value}</div></div>; }
function Info({ label, value }: { label: string; value: string }) { return <div className="grid grid-cols-[100px_1fr]"><dt className="text-slate-500">{label}</dt><dd className="font-semibold">{value}</dd></div>; }
function MiniChart({ title, data, suffix }: { title: string; data: number[]; suffix: string }) { const max = Math.max(...data); return <div className="card p-5"><h2 className="font-bold">{title}</h2><div className="mt-5 flex h-32 items-end gap-2">{data.map((v, i) => <div key={i} className="flex flex-1 flex-col items-center gap-2"><div className="w-full rounded-t-xl bg-blue-500" style={{ height: `${Math.max(12, (v / max) * 100)}%` }} /><span className="text-[10px] text-slate-500">{v}{suffix}</span></div>)}</div></div>; }
