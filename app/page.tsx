import { getDashboard } from '@/lib/analysis';
import { ProductCard, StatCard } from '@/components/Cards';
import Link from 'next/link';

export default function HomePage() {
  const data = getDashboard();
  return <div className="space-y-5">
    <section className="card p-5"><div className="flex flex-col justify-between gap-4 md:flex-row md:items-center"><div><h1 className="text-2xl font-black">メルカリ市場リサーチ</h1><p className="mt-1 text-sm text-slate-500">AI APIなしで、販売率・利益率・急上昇率から仕入れ候補を見つけます。</p></div><Link href="/search" className="btn-primary text-center">商品検索</Link></div></section>
    <section className="grid gap-4 md:grid-cols-3 xl:grid-cols-6">
      <StatCard label="総売上" value={`¥${data.stats.totalSales.toLocaleString()}`} sub="サンプル/収集データ集計" />
      <StatCard label="推定粗利益" value={`¥${data.stats.estimatedProfit.toLocaleString()}`} sub="手数料・送料を控除" />
      <StatCard label="販売商品数" value={`${data.stats.soldItems.toLocaleString()}件`} sub="販売済み件数" />
      <StatCard label="平均利益" value={`¥${data.stats.averageProfit.toLocaleString()}`} sub="商品グループ平均" />
      <StatCard label="再出品推奨" value={`${data.stats.relistCount}件`} sub="要チェック" />
      <StatCard label="急上昇商品" value={`${data.stats.trendingCount}件`} sub="直近30日比較" />
    </section>
    <section className="grid gap-5 xl:grid-cols-2">
      <Panel title="AI発見商品（現在はAIなし判定）" href="/discoveries">{data.aiDiscoveries.slice(0, 4).map((item) => <ProductCard key={item.productKey} item={item} action />)}</Panel>
      <Panel title="急上昇商品" href="/trending">{data.trending.slice(0, 4).map((item) => <ProductCard key={item.productKey} item={item} />)}</Panel>
      <Panel title="仕入れ推奨" href="/candidates">{data.sourcing.slice(0, 4).map((item) => <ProductCard key={item.productKey} item={item} action />)}</Panel>
      <Panel title="要注意商品" href="/low-competition">{data.warnings.slice(0, 4).map((item) => <ProductCard key={item.productKey} item={item} />)}</Panel>
    </section>
    <section className="card p-5"><h2 className="font-bold">調査中キーワード</h2><div className="mt-3 flex flex-wrap gap-2">{data.history.length ? data.history.map((h: any) => <span key={h.searchedAt} className="badge bg-blue-50 text-blue-700">{h.keyword} {h.resultCount}件</span>) : <span className="text-sm text-slate-500">検索すると履歴が保存されます。</span>}</div></section>
  </div>;
}

function Panel({ title, href, children }: { title: string; href: string; children: React.ReactNode }) {
  return <section className="space-y-3"><div className="flex items-center justify-between"><h2 className="font-black">{title}</h2><Link href={href} className="text-sm font-semibold text-brand">もっと見る</Link></div><div className="grid gap-3 md:grid-cols-2">{children}</div></section>;
}
