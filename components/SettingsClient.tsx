'use client';

import { useEffect, useState } from 'react';
import type { Settings } from '@/lib/types';

export function SettingsClient() {
  const [settings, setSettings] = useState<Settings | null>(null);
  useEffect(() => { fetch('/api/settings').then((r) => r.json()).then(setSettings); }, []);
  if (!settings) return null;
  async function save() { await fetch('/api/settings', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(settings) }); alert('保存しました'); }
  return <div className="card max-w-3xl p-5"><h1 className="text-2xl font-black">設定</h1><div className="mt-5 grid gap-4">
    <label className="grid gap-1 text-sm font-semibold">収集時間<input className="input" value={settings.collectionHour} onChange={(e) => setSettings({ ...settings, collectionHour: e.target.value })} /></label>
    <label className="grid gap-1 text-sm font-semibold">収集キーワード<textarea className="input min-h-28" value={settings.collectionKeywords} onChange={(e) => setSettings({ ...settings, collectionKeywords: e.target.value })} /></label>
    <label className="grid gap-1 text-sm font-semibold">利益率閾値（%）<input className="input" type="number" value={settings.minProfitRate} onChange={(e) => setSettings({ ...settings, minProfitRate: Number(e.target.value) })} /></label>
    <label className="grid gap-1 text-sm font-semibold">販売率閾値<input className="input" type="number" step="0.1" value={settings.minSalesRate} onChange={(e) => setSettings({ ...settings, minSalesRate: Number(e.target.value) })} /></label>
    <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={settings.notificationsEnabled} onChange={(e) => setSettings({ ...settings, notificationsEnabled: e.target.checked })} />通知設定</label>
    <button className="btn-primary w-fit" onClick={save}>保存</button>
  </div></div>;
}
