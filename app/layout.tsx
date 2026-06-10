import type { Metadata } from 'next';
import './globals.css';
import { Sidebar } from '@/components/Sidebar';

export const metadata: Metadata = { title: 'メルカリリサーチツール', description: 'AIなしで動くローカル市場調査ツール' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="ja"><body><Sidebar /><main className="min-h-screen p-4 lg:ml-64 lg:p-6">{children}</main></body></html>;
}
