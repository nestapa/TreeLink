'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import { getAppName } from '@/lib/env';
import { useDomain } from '@/lib/envClient';
import PublicView from '@/components/PublicView';
import { Profile, Page, LinkItem } from '@/lib/types';

// ─── Demo data — mirrors the exact same shape passed to PhonePreview ───────────

const DEMO_PROFILE: Profile = {
  id: 'demo',
  username: 'janedoe',
  display_name: 'Jane Doe',
  bio: 'Kreator & Pengembang Independen.',
  avatar_url: null,
  created_at: '',
  updated_at: '',
};

const DEMO_PAGE: Page = {
  id: 'demo-page',
  user_id: 'demo',
  slug: 'root',
  title: 'Jane Doe',
  description: 'Kreator & Pengembang Independen.',
  theme: {
    background_type: 'gradient',
    background_value: 'linear-gradient(160deg, #0f0f0f 0%, #1a1a1a 100%)',
    font_family: 'Inter',
    button_bg: '#262626',
    button_text: '#d4d4d4',
    button_style: 'rounded-xl',
    button_border: 'border border-neutral-700 shadow-md',
    text_color: '#e5e5e5',
    accent_color: '#a3a3a3',
  },
  created_at: '',
  updated_at: '',
};

const DEMO_LINKS: LinkItem[] = [
  {
    id: 'l1',
    page_id: 'demo-page',
    title: 'Direktori Proyek',
    type: 'page',
    url: 'proyek',
    child_page_id: 'sub-page',
    image_url: null,
    position: 1,
    is_active: true,
    clicks: 0,
    created_at: '',
    updated_at: '',
  },
  {
    id: 'l2',
    page_id: 'demo-page',
    title: 'Kontak WhatsApp',
    type: 'whatsapp',
    url: '6281234567890',
    child_page_id: null,
    image_url: null,
    position: 2,
    is_active: true,
    clicks: 0,
    created_at: '',
    updated_at: '',
  },
  {
    id: 'l3',
    page_id: 'demo-page',
    title: 'Instagram',
    type: 'social',
    url: 'https://instagram.com/janedoe',
    child_page_id: null,
    image_url: null,
    position: 3,
    is_active: true,
    clicks: 0,
    created_at: '',
    updated_at: '',
  },
  {
    id: 'l4',
    page_id: 'demo-page',
    title: 'Portofolio Web',
    type: 'url',
    url: 'https://janedoe.dev',
    child_page_id: null,
    image_url: null,
    position: 4,
    is_active: true,
    clicks: 0,
    created_at: '',
    updated_at: '',
  },
];

// ──────────────────────────────────────────────────────────────────────────────

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 15 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: 'spring' as const, stiffness: 100, damping: 15 },
  },
};

export default function Home() {
  const domain = useDomain();

  return (
    <div className="relative min-h-screen flex flex-col bg-[#fafafa] text-zinc-900 font-sans selection:bg-zinc-900 selection:text-white">

      {/* Navigation */}
      <motion.header
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full border-b border-zinc-200/60 bg-white/70 backdrop-blur-md sticky top-0 z-[60]"
      >
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="font-black text-xl tracking-tight text-zinc-900 hover:opacity-80 transition-opacity">
            {getAppName()}
          </Link>
          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="text-sm font-semibold text-zinc-500 hover:text-zinc-900 transition-colors px-3 py-2 rounded-lg"
            >
              Masuk
            </Link>
            <Link
              href="/register"
              className="text-sm font-semibold bg-zinc-900 hover:bg-zinc-800 text-white transition-all px-4 py-2 rounded-xl shadow-sm"
            >
              Mulai Gratis
            </Link>
          </div>
        </div>
      </motion.header>

      {/* Hero Section */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-12 sm:py-20 flex flex-col lg:flex-row items-center justify-between gap-16">

        {/* Left: Copy */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="flex-1 text-center lg:text-left space-y-7 max-w-xl"
        >
          <motion.div
            variants={itemVariants}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-100 border border-zinc-200 text-zinc-600 text-xs font-semibold"
          >
            <Sparkles className="h-3 w-3 text-zinc-400" />
            <span>Platform Tautan Bersarang</span>
          </motion.div>

          <motion.h1
            variants={itemVariants}
            className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.08] text-zinc-900"
          >
            Ekosistem digital dalam satu link.
          </motion.h1>

          <motion.p
            variants={itemVariants}
            className="text-zinc-500 text-base sm:text-lg leading-relaxed max-w-lg mx-auto lg:mx-0"
          >
            Kumpulkan semua tautan Anda dalam satu halaman minimalis.
          </motion.p>

          <motion.div
            variants={itemVariants}
            className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 pt-2"
          >
            <Link
              href="/register"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-zinc-900 hover:bg-zinc-800 text-white font-bold text-sm transition-all shadow-sm"
            >
              <span>Buat {getAppName()} Gratis</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/login"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-white hover:bg-zinc-50 border border-zinc-200 text-zinc-700 font-semibold text-sm transition-all"
            >
              <span>Kelola Dashboard</span>
            </Link>
          </motion.div>


        </motion.div>

        {/* Right: Phone Mockup — embeds real PublicView, identical to PhonePreview */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.6, type: 'spring', stiffness: 80 }}
          className="flex-1 w-full flex flex-col items-center justify-center max-w-[360px] mx-auto lg:mx-0 select-none"
        >
          <div className="text-center mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Pratinjau Nyata
            </span>
          </div>

          {/* Phone frame — identical to PhonePreview.tsx */}
          <div className="relative mx-auto bg-zinc-900 border-[14px] border-zinc-900 rounded-[3rem] h-[640px] w-[310px] shadow-[0_20px_50px_-15px_rgba(0,0,0,0.2)] overflow-hidden">
            {/* Dynamic Island */}
            <div className="absolute top-2 left-1/2 -translate-x-1/2 h-5 w-28 bg-zinc-800 rounded-full z-50">
              <div className="h-1.5 w-1.5 rounded-full bg-zinc-600 absolute right-4 top-1/2 -translate-y-1/2" />
            </div>

            {/* Embed real PublicView with demo data — same as PhonePreview */}
            <div className="h-full w-full overflow-y-auto no-scrollbar rounded-[2rem] pointer-events-none">
              <PublicView
                profile={DEMO_PROFILE}
                page={DEMO_PAGE}
                links={DEMO_LINKS}
                username="janedoe"
                isSubpage={false}
                parentSlug={null}
                isPreview={true}
              />
            </div>

            {/* Home Indicator */}
            <div className="absolute bottom-1.5 left-1/2 -translate-x-1/2 h-1 w-28 bg-zinc-700 rounded-full z-50" />
          </div>

          {/* Hint */}
          <p className="mt-4 text-center text-[11px] text-zinc-400 font-medium">
            Tampilan asli halaman publik Anda
          </p>
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="w-full border-t border-zinc-200 bg-white py-8 text-center text-xs text-zinc-500">
        <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© {new Date().getFullYear()} {getAppName()}. Didesain minimalis &amp; cepat.</p>
          <div className="flex gap-4 font-semibold text-zinc-500">
            <Link href="/login" className="hover:text-zinc-900 transition-colors">Masuk</Link>
            <Link href="/register" className="hover:text-zinc-900 transition-colors">Daftar</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
