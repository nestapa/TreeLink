'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Profile } from '@/lib/types';
import { User, Mail, Link as LinkIcon, Edit3, Upload, Camera, Save, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import Link from 'next/link';
import { getAppName } from '@/lib/env';
import { useDomain } from '@/lib/envClient';

export default function ProfileSettings() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const domain = useDomain();

  const supabase = createClient();

  useEffect(() => {
    fetchProfileData();
  }, []);

  const fetchProfileData = async () => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/login');
        return;
      }
      setEmail(user.email || '');

      const { data: prof, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (error || !prof) throw error;
      setProfile(prof);
      setUsername(prof.username || '');
      setDisplayName(prof.display_name || '');
      setBio(prof.bio || '');
      setAvatarUrl(prof.avatar_url || '');
    } catch (e) {
      toast.error('Gagal memuat detail profil');
    } finally {
      setLoading(false);
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const toastId = toast.loading('Mengunggah gambar avatar...');
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Tidak terautentikasi');

      const fileExt = file.name.split('.').pop();
      const filePath = `${user.id}/avatar-${Date.now()}.${fileExt}`;

      // Upload to storage bucket
      const { error: uploadError } = await supabase.storage
        .from('linktree-images')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('linktree-images')
        .getPublicUrl(filePath);

      setAvatarUrl(publicUrl);
      toast.success('Avatar berhasil diunggah!', { id: toastId });
    } catch (error: any) {
      toast.error(error.message || 'Unggahan gagal', { id: toastId });
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;

    const cleanUsername = username.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '');

    // Username checks
    if (cleanUsername.length < 3 || cleanUsername.length > 15) {
      toast.error('Nama pengguna harus antara 3 dan 15 karakter');
      return;
    }

    setSaving(true);
    try {
      // Check if username changed and is unique
      if (cleanUsername !== profile.username) {
        const { data: existingUser } = await supabase
          .from('profiles')
          .select('id')
          .eq('username', cleanUsername)
          .maybeSingle();

        if (existingUser) {
          toast.error('Nama pengguna ini sudah digunakan');
          setSaving(false);
          return;
        }
      }

      // Update profile DB table
      const { error } = await supabase
        .from('profiles')
        .update({
          username: cleanUsername,
          display_name: displayName.trim() || null,
          bio: bio.trim() || null,
          avatar_url: avatarUrl || null,
          updated_at: new Date().toISOString(),
        })
        .eq('id', profile.id);

      if (error) throw error;

      // Update local profile state
      setProfile({
        ...profile,
        username: cleanUsername,
        display_name: displayName.trim() || null,
        bio: bio.trim() || null,
        avatar_url: avatarUrl || null,
      });

      toast.success('Pengaturan profil berhasil diperbarui');
      router.refresh();
    } catch (error: any) {
      toast.error(error.message || 'Gagal menyimpan pengaturan');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[400px]">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-zinc-900 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="flex-1 max-w-2xl w-full mx-auto px-4 py-8 space-y-6 bg-zinc-50 text-zinc-900">
      {/* Back button */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => router.back()}
          className="p-2 rounded-lg bg-white border border-zinc-200 text-zinc-500 hover:text-zinc-800 hover:bg-zinc-50 transition-colors shadow-sm cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-800">Pengaturan Profil</h1>
          <p className="text-xs text-zinc-500 mt-0.5">Edit pengaturan tampilan, bio, dan pilih nama pengguna publik.</p>
        </div>
      </div>

      <div className="bg-white border border-zinc-200 rounded-2xl overflow-hidden p-6 sm:p-8 shadow-sm">
        <form onSubmit={handleSaveSettings} className="space-y-6">
          {/* Avatar Upload Selection Section */}
          <div className="flex flex-col items-center sm:flex-row gap-6 pb-6 border-b border-zinc-200">
            <div className="relative group h-24 w-24 rounded-full overflow-hidden border-2 border-zinc-200 bg-zinc-50 flex items-center justify-center">
              {avatarUrl ? (
                <img src={avatarUrl} alt="Avatar" className="h-full w-full object-cover" />
              ) : (
                <User className="h-10 w-10 text-zinc-300" />
              )}
              
              {/* Overlay hover upload */}
              <label className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center cursor-pointer text-zinc-200 text-[10px] font-semibold gap-1">
                <Camera className="h-4 w-4" />
                <span>Unggah</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  className="hidden"
                />
              </label>
            </div>

            <div className="flex-1 text-center sm:text-left space-y-1">
              <h3 className="font-bold text-sm text-zinc-800">Foto Profil</h3>
              <p className="text-xs text-zinc-500 max-w-sm leading-relaxed">
                Unggah avatar kustom (PNG, JPG, WEBP). Dimensi yang disarankan adalah 256x256 piksel.
              </p>
              <label className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-700 hover:text-zinc-900 cursor-pointer mt-1 bg-zinc-50 border border-zinc-200 px-3 py-1.5 rounded-lg transition-colors">
                <Upload className="h-3.5 w-3.5" />
                <span>Pilih berkas</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {/* Form details input */}
          <div className="space-y-4">
            {/* Account Email (Disabled) */}
            <div className="space-y-1.5">
              <label className="text-xs text-zinc-600 font-semibold block">Email Akun</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-zinc-400">
                  <Mail className="h-4 w-4" />
                </span>
                <input
                  type="email"
                  disabled
                  value={email}
                  className="w-full bg-zinc-100 border border-zinc-200 rounded-lg pl-10 pr-3 py-2.5 text-xs text-zinc-500 cursor-not-allowed focus:outline-none"
                />
              </div>
              <p className="text-[10px] text-zinc-500">Alamat email telah diverifikasi dan tidak dapat diubah.</p>
            </div>

            {/* Custom Public URL / Username */}
            <div className="space-y-1.5">
              <label className="text-xs text-zinc-600 font-semibold block">Nama Pengguna {getAppName()} Publik</label>
              <div className="flex rounded-lg border border-zinc-200 shadow-sm overflow-hidden focus-within:ring-1 focus-within:ring-zinc-400 bg-white">
                <span className="bg-zinc-50 border-r border-zinc-200 text-zinc-500 text-sm font-mono px-3 flex items-center select-none">
                  {domain}/
                </span>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, ''))}
                  placeholder="nama-saya"
                  className="flex-1 px-3 py-2.5 text-sm text-zinc-900 font-mono focus:outline-none"
                />
              </div>
              <p className="text-[10px] text-zinc-500">
                Ini menentukan URL publik Anda: <strong className="text-zinc-700 font-mono font-normal">{domain}/{username}</strong>. Min. 3 karakter, hanya huruf/angka/tanda hubung/garis bawah.
              </p>
            </div>

            {/* Display name */}
            <div className="space-y-1.5">
              <label className="text-xs text-zinc-600 font-semibold block">Nama Tampilan</label>
              <input
                type="text"
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="misal: Jane Doe"
                className="w-full bg-white border border-zinc-200 rounded-lg px-3 py-2.5 text-sm text-zinc-900 focus:ring-1 focus:ring-zinc-400 focus:outline-none"
              />
            </div>

            {/* Biography */}
            <div className="space-y-1.5">
              <label className="text-xs text-zinc-600 font-semibold block">Biografi</label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Beri tahu pengunjung tentang diri Anda, tujuan, atau pekerjaan Anda..."
                rows={4}
                className="w-full bg-white border border-zinc-200 rounded-lg px-3 py-2.5 text-sm text-zinc-900 focus:ring-1 focus:ring-zinc-400 focus:outline-none resize-none"
              />
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t border-zinc-200 mt-6">
            <Link
              href="/dashboard"
              className="px-4 py-2.5 rounded-xl border border-zinc-200 bg-white text-zinc-600 text-sm font-semibold hover:bg-zinc-50 transition-colors"
            >
              Batal
            </Link>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-sm font-semibold disabled:opacity-50 transition-colors shadow-sm"
            >
              <Save className="h-4 w-4" />
              <span>{saving ? 'Menyimpan...' : 'Simpan Pengaturan'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
