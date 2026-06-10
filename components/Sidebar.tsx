import Link from 'next/link';
import { BarChart3, Bookmark, Home, Search, Settings, Sparkles, TrendingUp } from 'lucide-react';

const links = [
  { href: '/', label: 'ホーム', sub: 'ダッシュボード', icon: Home },
  { href: '/search', label: 'リサーチ', sub: '商品検索・分析', icon: Search },
  { href: '/discoveries', label: 'AI発見商品', sub: 'AIなし判定', icon: Sparkles },
  { href: '/trending', label: '急上昇', sub: '直近ランキング', icon: TrendingUp },
  { href: '/low-competition', label: '競合が少ない', sub: '需給ギャップ', icon: BarChart3 },
  { href: '/candidates', label: '仕入れ候補', sub: '保存・CSV', icon: Bookmark },
  { href: '/settings', label: '設定', sub: '各種設定', icon: Settings }
];

export function Sidebar() {
  return <aside className="fixed inset-y-0 left-0 hidden w-64 bg-navy p-5 text-white lg:block">
    <div className="mb-8 flex items-center gap-3">
      <div className="grid h-11 w-11 place-items-center rounded-2xl bg-white/10"><Search /></div>
      <div><div className="font-bold">リサーチツール</div><div className="text-xs text-slate-300">メルカリ物販</div></div>
    </div>
    <nav className="space-y-2">
      {links.map(({ href, label, sub, icon: Icon }) => <Link key={href} href={href} className="flex items-center gap-3 rounded-2xl px-3 py-3 text-sm text-slate-200 hover:bg-blue-600 hover:text-white">
        <Icon size={19} /><span><span className="block font-semibold">{label}</span><span className="text-xs text-slate-400">{sub}</span></span>
      </Link>)}
    </nav>
    <div className="absolute bottom-5 left-5 right-5 rounded-2xl bg-white/10 p-4 text-xs text-slate-200">
      <div>データ期間</div><div className="mt-1 font-semibold text-white">直近60日</div><div className="mt-4">AI API</div><div className="mt-1 font-semibold text-emerald-300">未契約でも利用可</div>
    </div>
  </aside>;
}
