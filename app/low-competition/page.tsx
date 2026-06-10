import { RankingTable } from '@/components/Cards';
import { getInsights } from '@/lib/analysis';

export default function LowCompetitionPage() {
  const items = getInsights().sort((a, b) => b.competitionScore - a.competitionScore);
  return <div className="space-y-5"><div className="card p-5"><h1 className="text-2xl font-black">競合が少ない商品</h1><p className="mt-1 text-sm text-slate-500">販売済み件数 ÷ 出品数 が高い順に表示します。</p></div><RankingTable items={items} mode="competition" /></div>;
}
