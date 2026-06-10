import { NextResponse } from 'next/server';
import { getSettings, saveSettings } from '@/lib/db';
import type { Settings } from '@/lib/types';

export const dynamic = 'force-dynamic';

export function GET() { return NextResponse.json(getSettings()); }

export async function POST(request: Request) {
  const settings = await request.json() as Settings;
  saveSettings(settings);
  return NextResponse.json({ ok: true });
}
