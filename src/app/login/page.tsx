'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Mail, Lock, LogIn, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { getAppName } from '@/lib/env';

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const supabase = createClient();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      toast.error('Email dan kata sandi wajib diisi');
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password: password.trim(),
      });

      if (error) throw error;

      toast.success('Berhasil masuk!');
      router.push('/dashboard');
      router.refresh();
    } catch (error: any) {
      toast.error(error.message || 'Autentikasi gagal');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center px-4 overflow-hidden bg-zinc-50">
      {/* Sleek Glowing Background Ambient Gradients */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] rounded-full bg-zinc-900/5 blur-[100px] pointer-events-none animate-pulse-slow"></div>
      <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-[350px] h-[350px] rounded-full bg-purple-500/5 blur-[100px] pointer-events-none animate-pulse-slow"></div>

      <div className="relative w-full max-w-md bg-white border border-zinc-200 rounded-3xl p-8 shadow-xl flex flex-col items-center">
        {/* Branding header */}
        <Link href="/" className="flex items-center font-black text-2xl tracking-tight text-zinc-900 mb-6 hover:scale-105 transition-transform duration-300">
          <span>{getAppName()}</span>
        </Link>

        <div className="text-center mb-8">
          <h2 className="text-xl font-bold tracking-tight text-zinc-900">Selamat datang kembali</h2>
          <p className="text-xs text-zinc-600 mt-1">Masuk untuk mengelola direktori & tautan Anda.</p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleLogin} className="w-full space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs text-zinc-600 font-semibold block">Alamat Email</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-zinc-400">
                <Mail className="h-4 w-4" />
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="anda@contoh.com"
                className="w-full bg-zinc-50 border border-zinc-200 rounded-xl pl-10 pr-3 py-2.5 text-sm text-zinc-900 placeholder-zinc-400 focus:bg-white focus:ring-1 focus:ring-zinc-400 focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between items-center">
              <label className="text-xs text-zinc-600 font-semibold block">Kata Sandi</label>
            </div>
            <div className="relative">
              <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-zinc-400">
                <Lock className="h-4 w-4" />
              </span>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-zinc-50 border border-zinc-200 rounded-xl pl-10 pr-3 py-2.5 text-sm text-zinc-900 placeholder-zinc-400 focus:bg-white focus:ring-1 focus:ring-zinc-400 focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 disabled:opacity-50 text-white font-bold text-sm transition-all hover:scale-[1.01] shadow-lg shadow-zinc-900/10 mt-2"
          >
            <LogIn className="h-4 w-4" />
            <span>{loading ? 'Mengautentikasi...' : 'Masuk'}</span>
          </button>
        </form>

        <p className="text-xs text-zinc-600 mt-8 text-center">
          Belum punya akun?{' '}
          <Link href="/register" className="font-semibold text-zinc-900 hover:text-zinc-600 transition-colors inline-flex items-center gap-0.5">
            <span>Daftar di sini</span>
            <ArrowRight className="h-3 w-3" />
          </Link>
        </p>
      </div>
    </div>
  );
}
