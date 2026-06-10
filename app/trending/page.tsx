import { RankingTable } from '@/components/Cards';
import { getInsights } from '@/lib/analysis';

export default function TrendingPage() {
  const items = getInsights().sort((a, b) => b.trendRate - a.trendRate);
  return <div className="space-y-5"><div className="card p-5"><h1 className="text-2xl font-black">急上昇商品</h1><p className="mt-1 text-sm text-slate-500">直近30日と前30日を比較し、販売数増加率でランキング表示します。</p></div><RankingTable items={items} mode="trend" /></div>;
}
