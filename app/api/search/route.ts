import { NextResponse } from 'next/server';
import { getInsights } from '@/lib/analysis';
import { getProducts, insertProducts, recordSearch } from '@/lib/db';
import { collectMercariKeyword } from '@/lib/collectors/mercari-playwright';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const keyword = searchParams.get('keyword') ?? '';
  const rows = getProducts(keyword);
  recordSearch(keyword || '全件', rows.length);
  return NextResponse.json({ rows, insights: getInsights(keyword) });
}

export async function POST(request: Request) {
  const body = await request.json() as { keyword: string; collect?: boolean };
  if (body.collect) {
    const rows = await collectMercariKeyword({ keyword: body.keyword, headless: false });
    insertProducts(rows);
  }
  const rows = getProducts(body.keyword);
  recordSearch(body.keyword, rows.length);
  return NextResponse.json({ rows, insights: getInsights(body.keyword) });
}
