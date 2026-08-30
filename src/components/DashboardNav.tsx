'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { User, LogOut, Copy, Share2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { getAppName } from '@/lib/env';
import { useDomain } from '@/lib/envClient';

export default function DashboardNav({ username }: { username: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();
  const domain = useDomain();

  const handleCopyLink = () => {
    const linkUrl = `${domain}/${username}`;
    navigator.clipboard.writeText(linkUrl)
      .then(() => {
        toast.success('Link halaman berhasil disalin!');
      })
      .catch(() => {
        toast.error('Gagal menyalin link');
      });
  };

  const handleShareLink = async () => {
    const linkUrl = `${domain}/${username}`;
    const shareData = {
      title: `${username} - ${getAppName()}`,
      text: `Kunjungi halaman linktree saya!`,
      url: linkUrl,
    };

    if (navigator.share && navigator.canShare && navigator.canShare(shareData)) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          toast.error('Gagal membagikan link');
        }
      }
    } else {
      handleCopyLink();
    }
  };

  const handleSignOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      toast.error('Gagal keluar');
    } else {
      toast.success('Berhasil keluar');
      router.push('/login');
      router.refresh();
    }
  };

  const isActive = (path: string) => pathname === path;

  return (
    <header className="sticky top-0 z-40 w-full border-b border-zinc-200 bg-white/80 backdrop-blur-md">
      <div className="flex h-16 items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-6">
          <Link href="/dashboard" className="flex items-center font-bold text-xl tracking-tight text-zinc-900">
            <span>{getAppName()}</span>
          </Link>
          
          <nav className="hidden md:flex items-center gap-4 text-sm font-medium">
            <Link
              href="/dashboard"
              className={`transition-colors hover:text-zinc-900 ${
                isActive('/dashboard') ? 'text-zinc-900 font-semibold' : 'text-zinc-500'
              }`}
            >
              Halaman Saya
            </Link>
            <Link
              href="/dashboard/settings"
              className={`transition-colors hover:text-zinc-900 ${
                isActive('/dashboard/settings') ? 'text-zinc-900 font-semibold' : 'text-zinc-500'
              }`}
            >
              Pengaturan Profil
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-3">
          {/* Salin Link Halaman */}
          <button
            onClick={handleCopyLink}
            title="Salin Link Halaman"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-500 hover:text-zinc-900 hover:bg-zinc-50 transition-all shadow-sm cursor-pointer"
          >
            <Copy className="h-4 w-4" />
          </button>

          {/* Bagikan Halaman */}
          <button
            onClick={handleShareLink}
            title="Bagikan Halaman"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-500 hover:text-zinc-900 hover:bg-zinc-50 transition-all shadow-sm cursor-pointer"
          >
            <Share2 className="h-4 w-4" />
          </button>

          <Link
            href="/dashboard/settings"
            className={`p-2 rounded-lg hover:bg-zinc-100 transition-colors md:hidden ${
              isActive('/dashboard/settings') ? 'text-zinc-900 bg-zinc-100' : 'text-zinc-500'
            }`}
            title="Pengaturan Profil"
          >
            <User className="h-5 w-5" />
          </Link>

          <button
            onClick={handleSignOut}
            className="flex items-center gap-1.5 text-xs text-zinc-600 hover:text-red-600 transition-colors px-3 py-1.5 rounded-lg hover:bg-zinc-100 border border-transparent hover:border-zinc-200"
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">Keluar</span>
          </button>
        </div>
      </div>
    </header>
  );
}
