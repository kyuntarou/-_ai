import { getDb } from '@/lib/db';

export const dynamic = 'force-dynamic';

export function GET() {
  const rows = getDb().prepare('SELECT title, target_price, memo, created_at FROM purchase_candidates ORDER BY created_at DESC').all() as Record<string, unknown>[];
  const header = ['商品名', '目標価格', 'メモ', '追加日'];
  const csv = [header.join(','), ...rows.map((row) => [row.title, row.target_price, row.memo, row.created_at].map((value) => `"${String(value ?? '').replace(/"/g, '""')}"`).join(','))].join('\n');
  return new Response(`\uFEFF${csv}`, {
    headers: {
      'content-type': 'text/csv; charset=utf-8',
      'content-disposition': 'attachment; filename="purchase-candidates.csv"'
    }
  });
}
