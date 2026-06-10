import { ProductCard } from '@/components/Cards';
import { getInsights } from '@/lib/analysis';

export default function DiscoveriesPage() {
  const items = getInsights().sort((a, b) => b.recommendationScore - a.recommendationScore);
  return <div className="space-y-5"><Header title="AI発見商品" sub="現在はAIなしのルールベース判定。将来OpenAI/Claude/Gemini/Ollamaへ差し替え可能です。" /><div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{items.map((item) => <ProductCard key={item.productKey} item={item} action />)}</div></div>;
}
function Header({ title, sub }: { title: string; sub: string }) { return <div className="card p-5"><h1 className="text-2xl font-black">{title}</h1><p className="mt-1 text-sm text-slate-500">{sub}</p></div>; }
