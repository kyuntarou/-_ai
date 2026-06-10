import { NextResponse } from 'next/server';
import { getDashboard } from '@/lib/analysis';

export const dynamic = 'force-dynamic';

export function GET() {
  return NextResponse.json(getDashboard());
}
