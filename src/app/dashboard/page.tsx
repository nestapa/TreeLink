'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { Page, Profile } from '@/lib/types';
import {
  FolderTree,
  ArrowUpRight,
  ChevronRight,
  TrendingUp
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function DashboardHome() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [pages, setPages] = useState<Page[]>([]);
  const [linksCount, setLinksCount] = useState<Record<string, number>>({});
  const [clicksCount, setClicksCount] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);

  const supabase = createClient();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Profile load
      const { data: prof } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();
      setProfile(prof);

      // Load all pages
      const { data: pagesList } = await supabase
        .from('pages')
        .select('*')
        .eq('user_id', user.id);
      
      const verifiedPages = pagesList || [];
      setPages(verifiedPages);

      // If root page doesn't exist, create it (fallback guarantee)
      const hasRoot = verifiedPages.some(p => p.slug === 'root');
      let finalPages = [...verifiedPages];
      if (!hasRoot && prof) {
        const { data: newRoot } = await supabase
          .from('pages')
          .insert({
            user_id: user.id,
            title: prof.display_name || 'Halaman Utama',
            slug: 'root',
            description: prof.bio || 'Selamat datang di TreeLink saya!',
          })
          .select()
          .single();
        if (newRoot) {
          finalPages.push(newRoot);
          setPages(finalPages);
        }
      }

      // Fetch links and clicks counts for each page
      const tempLinksCount: Record<string, number> = {};
      const tempClicksCount: Record<string, number> = {};

      for (const pageItem of finalPages) {
        // Links count
        const { count: linkCount } = await supabase
          .from('links')
          .select('*', { count: 'exact', head: true })
          .eq('page_id', pageItem.id);
        tempLinksCount[pageItem.id] = linkCount || 0;

        // Clicks count (sum clicks from all links in this page)
        const { data: pageLinks } = await supabase
          .from('links')
          .select('clicks')
          .eq('page_id', pageItem.id);
        const sumClicks = pageLinks ? pageLinks.reduce((sum, link) => sum + (link.clicks || 0), 0) : 0;
        tempClicksCount[pageItem.id] = sumClicks;
      }

      setLinksCount(tempLinksCount);
      setClicksCount(tempClicksCount);
    } catch (e) {
      toast.error('Gagal memuat data ringkasan dashboard');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[400px]">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-zinc-400 border-t-transparent"></div>
      </div>
    );
  }

  // Calculate overall stats
  const totalLinks = Object.values(linksCount).reduce((a, b) => a + b, 0);
  const totalClicks = Object.values(clicksCount).reduce((a, b) => a + b, 0);
  const rootPage = pages.find(p => p.slug === 'root');

  return (
    <div className="flex-1 max-w-5xl w-full mx-auto px-4 py-8 space-y-8 animate-in fade-in duration-300">
      {/* 1. Header Greeting */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Hai, {profile?.display_name || profile?.username || 'Linker'} 👋
          </h1>
          <p className="text-sm text-zinc-500 mt-1">
            Kelola direktori tautan Anda, sesuaikan gaya, dan lihat pratinjau analisis.
          </p>
        </div>
      </div>

      {/* 2. Overview Stats Panel */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white border border-zinc-200 rounded-2xl p-5 flex flex-col justify-between shadow-sm">
          <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-zinc-500">
            Total Tautan
          </span>
          <span className="text-2xl sm:text-3xl font-black text-zinc-900 mt-2">{totalLinks}</span>
        </div>
        <div className="bg-white border border-zinc-200 rounded-2xl p-5 flex flex-col justify-between shadow-sm">
          <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-zinc-500">
            Total Klik Tautan
          </span>
          <span className="text-2xl sm:text-3xl font-black text-zinc-900 mt-2 flex items-center gap-1">
            <TrendingUp className="h-5 w-5 shrink-0 hidden sm:inline" />
            <span>{totalClicks}</span>
          </span>
        </div>
      </div>

      {/* 3. Main Root Page Card */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-zinc-500 font-bold text-sm px-1">
          <FolderTree className="h-4 w-4 text-zinc-600" />
          <span>Halaman Utama Saya</span>
        </div>

        {rootPage ? (
          <div className="group relative bg-white border border-zinc-200 hover:border-zinc-300 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all duration-300 shadow-sm hover:shadow-md">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-bold text-lg text-zinc-900 group-hover:text-zinc-600 transition-colors">
                  {rootPage.title}
                </h3>
                <span className="text-[9px] font-bold uppercase tracking-wider bg-zinc-100 text-zinc-600 border border-zinc-200 px-2 py-0.5 rounded-full">
                  Halaman Root Utama
                </span>
              </div>
              
              <p className="text-xs text-zinc-500 mt-1 truncate">
                Tautan Publik: <span className="font-mono text-zinc-700 underline">/{profile?.username}</span>
              </p>

              <div className="flex items-center gap-3 mt-3 flex-wrap">
                <span className="text-xs text-zinc-500 font-semibold">
                  <strong className="text-zinc-900 font-bold">{(linksCount[rootPage.id] || 0)}</strong> tautan
                </span>
                <span className="h-1.5 w-1.5 rounded-full bg-zinc-200" />
                <span className="text-xs text-zinc-500 font-semibold">
                  <strong className="text-zinc-900 font-bold">{(clicksCount[rootPage.id] || 0)}</strong> klik halaman
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3 self-end sm:self-center shrink-0">
              {/* Public Link view */}
              <a
                href={`/${profile?.username}`}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2.5 rounded-xl border border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-500 hover:text-zinc-800 transition-all shadow-sm"
                title="Lihat Halaman Publik"
              >
                <ArrowUpRight className="h-5 w-5" />
              </a>

              {/* Edit Page */}
              <Link
                href={`/dashboard/page/${rootPage.id}`}
                className="flex items-center gap-1.5 bg-zinc-900 hover:bg-zinc-800 text-white px-5 py-2.5 text-xs font-bold rounded-xl transition-all shadow-sm"
              >
                <span>Kelola Profil & Tautan</span>
                <ChevronRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        ) : (
          <div className="bg-white border border-dashed border-zinc-300 rounded-2xl p-8 text-center text-zinc-500">
            Halaman Utama tidak ditemukan. Muat ulang halaman untuk membuatnya kembali.
          </div>
        )}
      </div>
    </div>
  );
}
