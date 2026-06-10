import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export const dynamic = 'force-dynamic';

export function GET() {
  const rows = getDb().prepare('SELECT id, product_key as productKey, title, image_url as imageUrl, target_price as targetPrice, memo, created_at as createdAt FROM purchase_candidates ORDER BY updated_at DESC').all();
  return NextResponse.json(rows);
}

export async function POST(request: Request) {
  const body = await request.json() as { productKey: string; title: string; imageUrl: string; targetPrice: number; memo?: string };
  getDb().prepare('INSERT INTO purchase_candidates(product_key, title, image_url, target_price, memo) VALUES(?, ?, ?, ?, ?)')
    .run(body.productKey, body.title, body.imageUrl, body.targetPrice, body.memo ?? '');
  return NextResponse.json({ ok: true });
}

export async function PATCH(request: Request) {
  const body = await request.json() as { id: number; memo: string };
  getDb().prepare('UPDATE purchase_candidates SET memo = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(body.memo, body.id);
  return NextResponse.json({ ok: true });
}
