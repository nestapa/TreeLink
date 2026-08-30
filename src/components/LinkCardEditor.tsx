'use client';

import { useState } from 'react';
import Link from 'next/link';
import { LinkItem, Page } from '@/lib/types';
import { createClient } from '@/lib/supabase/client';
import {
  ArrowUp,
  ArrowDown,
  Trash2,
  Edit2,
  Eye,
  EyeOff,
  Link as LinkIcon,
  MessageCircle,
  FolderTree,
  Upload,
  Image as ImageIcon,
  Check,
  X,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  TrendingUp,
  Music,
  Globe,
  Settings
} from 'lucide-react';
import toast from 'react-hot-toast';

interface LinkCardEditorProps {
  link: LinkItem;
  pages: Page[]; // Available pages for nesting drop-down
  onUpdate: (updatedLink: LinkItem) => Promise<void>;
  onDelete: (linkId: string) => Promise<void>;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  isFirst: boolean;
  isLast: boolean;
}

export default function LinkCardEditor({
  link,
  pages,
  onUpdate,
  onDelete,
  onMoveUp,
  onMoveDown,
  isFirst,
  isLast,
}: LinkCardEditorProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(link.title);
  const [type, setType] = useState(link.type);
  const [url, setUrl] = useState(link.url || '');
  const [childPageId, setChildPageId] = useState(link.child_page_id || '');
  const [imageUrl, setImageUrl] = useState(link.image_url || '');
  const [isAutoplay, setIsAutoplay] = useState(link.is_autoplay || false);
  const [loading, setLoading] = useState(false);

  const supabase = createClient();

  const childPage = pages.find((p) => p.id === link.child_page_id);
  const childPageSlug = childPage ? childPage.slug : '';

  const handleToggleActive = async () => {
    try {
      await onUpdate({
        ...link,
        is_active: !link.is_active,
      });
      toast.success(link.is_active ? 'Tautan dinonaktifkan' : 'Tautan diaktifkan');
    } catch (e) {
      toast.error('Gagal mengalihkan status');
    }
  };

  const handleSave = async () => {
    if (!title.trim()) {
      toast.error('Judul wajib diisi');
      return;
    }

    if (type !== 'page' && !url.trim()) {
      toast.error(type === 'music' ? 'URL file musik wajib diisi' : 'URL tujuan wajib diisi');
      return;
    }

    if (type === 'page' && !childPageId) {
      toast.error('Silakan pilih subhalaman tujuan');
      return;
    }

    setLoading(true);
    try {
      let finalUrl = url;
      if (type === 'page') {
        const targetPage = pages.find((p) => p.id === childPageId);
        finalUrl = targetPage ? targetPage.slug : 'subpage';
      }

      await onUpdate({
        ...link,
        title,
        type,
        url: finalUrl,
        child_page_id: type === 'page' ? childPageId : null,
        image_url: imageUrl || null,
        is_autoplay: type === 'music' ? isAutoplay : false,
      });
      setIsEditing(false);
      toast.success('Tautan berhasil diperbarui');
    } catch (e) {
      toast.error('Gagal menyimpan pembaruan tautan');
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const toastId = toast.loading('Mengunggah gambar...');
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error('Tidak terautentikasi');

      const fileExt = file.name.split('.').pop();
      const filePath = `${user.id}/${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('linktree-images')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const {
        data: { publicUrl },
      } = supabase.storage.from('linktree-images').getPublicUrl(filePath);

      setImageUrl(publicUrl);
      toast.success('Thumbnail berhasil diunggah!', { id: toastId });
    } catch (error: any) {
      toast.error(error.message || 'Unggahan gagal', { id: toastId });
    }
  };

  const handleDelete = async () => {
    if (confirm('Apakah Anda yakin ingin menghapus tautan ini?')) {
      try {
        await onDelete(link.id);
        toast.success('Tautan dihapus');
      } catch (e) {
        toast.error('Gagal menghapus tautan');
      }
    }
  };

  return (
    <div className="bg-white border border-zinc-200 rounded-2xl p-4 sm:p-5 relative transition-all duration-300 shadow-sm hover:border-zinc-300">
      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
        {/* Main Content Wrapper for Mobile */}
        <div className="flex items-start sm:items-center gap-3 sm:gap-4 flex-1 min-w-0">
          {/* drag/position handle */}
          <div className="flex flex-col gap-1 shrink-0">
            <button
              disabled={isFirst}
              onClick={onMoveUp}
              className="p-1 rounded-md bg-zinc-50 border border-zinc-200 text-zinc-500 hover:text-zinc-700 disabled:opacity-30 disabled:hover:text-zinc-500 transition-colors"
              title="Pindahkan Ke Atas"
            >
              <ChevronUp className="h-4 w-4" />
            </button>
            <button
              disabled={isLast}
              onClick={onMoveDown}
              className="p-1 rounded-md bg-zinc-50 border border-zinc-200 text-zinc-500 hover:text-zinc-700 disabled:opacity-30 disabled:hover:text-zinc-500 transition-colors"
              title="Pindahkan Ke Bawah"
            >
              <ChevronDown className="h-4 w-4" />
            </button>
          </div>

          {/* Thumbnail Preview */}
          <div className="relative h-12 w-12 rounded-lg bg-zinc-100 overflow-hidden flex items-center justify-center border border-zinc-200 shrink-0">
            {imageUrl ? (
              <img src={imageUrl} alt="" className="h-full w-full object-cover" />
            ) : (
              <div className="text-zinc-400">
                {type === 'url' && <Globe className="h-5 w-5" />}
                {type === 'page' && <FolderTree className="h-5 w-5 text-zinc-700" />}
                {type === 'whatsapp' && <MessageCircle className="h-5 w-5 text-emerald-600" />}
                {type === 'social' && <Globe className="h-5 w-5" />}
                {type === 'music' && <Music className="h-5 w-5 text-zinc-500 animate-pulse" />}
              </div>
            )}
          </div>

          {/* Info detail */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h4 className="font-bold text-sm sm:text-base text-zinc-800 truncate flex items-center gap-1.5">
                <span>{title}</span>
              </h4>
              <span className="text-[10px] text-zinc-500 font-medium bg-zinc-50 border border-zinc-200 px-2 py-0.5 rounded-md flex items-center gap-1 shrink-0">
                <TrendingUp className="h-3 w-3 text-emerald-600" />
                <span>{link.clicks || 0} klik</span>
              </span>
              {type === 'music' && isAutoplay && (
                <span className="text-[9px] font-bold uppercase tracking-wider bg-zinc-50 text-zinc-700 border border-zinc-200 px-1.5 py-0.5 rounded-full">
                  Autoplay Nyala
                </span>
              )}
            </div>

            <p className="text-[11px] sm:text-xs text-zinc-500 mt-1 truncate max-w-sm flex items-center gap-1 font-mono">
              {type === 'page' ? (
                <>
                  <FolderTree className="h-3 w-3 text-zinc-700 shrink-0" />
                  <span>Subhalaman: /{childPageSlug || 'subpage'}</span>
                </>
              ) : type === 'music' ? (
                <>
                  <Music className="h-3 w-3 text-zinc-500 shrink-0" />
                  <span className="truncate">{url || 'Tidak ada audio source'}</span>
                </>
              ) : (
                <>
                  <LinkIcon className="h-3 w-3 text-zinc-450 shrink-0" />
                  <span className="truncate">{url || 'Tidak ada URL'}</span>
                </>
              )}
            </p>
            {type === 'page' && link.child_page_id && (
              <p className="text-[10px] text-zinc-500 mt-1 font-medium">
                💡 Klik <strong>Kelola Tautan</strong> untuk menambah link di dalam subhalaman ini
              </p>
            )}
          </div>
        </div>

        {/* Action button */}
        <div className="grid grid-cols-2 sm:flex sm:items-center gap-2 shrink-0 w-full sm:w-auto">
          {/* For page-type links: show a direct link to manage its sub-links */}
          {type === 'page' && link.child_page_id && (
            <Link
              href={`/dashboard/page/${link.child_page_id}`}
              className="flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg border border-zinc-200 bg-zinc-50 text-zinc-700 hover:bg-zinc-100 transition-all text-[11px] font-bold col-span-2 sm:col-span-1"
              title="Kelola link di dalam subhalaman ini"
            >
              <Settings className="h-3.5 w-3.5" />
              <span>Kelola Tautan</span>
            </Link>
          )}

          <button
            onClick={handleToggleActive}
            className={`flex items-center justify-center p-2 sm:p-1.5 rounded-lg border transition-all ${
              link.is_active
                ? 'bg-emerald-50 border-emerald-200 text-emerald-600 hover:bg-emerald-100'
                : 'bg-zinc-50 border-zinc-200 text-zinc-400 hover:bg-zinc-100'
            }`}
            title={link.is_active ? 'Matikan Tautan' : 'Aktifkan Tautan'}
          >
            {link.is_active ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
          </button>

          <button
            onClick={() => setIsEditing(!isEditing)}
            className="flex items-center justify-center p-2 sm:p-1.5 rounded-lg border border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-500 hover:text-zinc-700 transition-all shadow-sm"
            title="Edit Detail Tautan"
          >
            <Edit2 className="h-4 w-4" />
          </button>
          
          <button
            onClick={handleDelete}
            className="flex items-center justify-center p-2 sm:p-1.5 rounded-lg border border-transparent hover:border-red-100 hover:bg-red-50 text-zinc-400 hover:text-red-600 transition-all col-span-2 sm:col-span-1"
            title="Hapus Tautan"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* editing block form */}
      {isEditing && (
        <form onSubmit={handleSave} className="mt-4 pt-4 border-t border-zinc-200 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs text-zinc-500 block font-semibold">Judul Tautan</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-white border border-zinc-200 rounded-lg px-3 py-2 text-xs text-zinc-900 focus:ring-1 focus:ring-zinc-400 focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs text-zinc-500 block font-semibold">Tipe Tautan</label>
              <select
                value={type}
                onChange={(e) => {
                  setType(e.target.value as any);
                  setUrl('');
                  setChildPageId('');
                }}
                className="w-full bg-white border border-zinc-200 rounded-lg px-3 py-2 text-xs text-zinc-900 focus:ring-1 focus:ring-zinc-400 focus:outline-none animate-in fade-in"
              >
                <option value="url">URL Web Eksternal (Gambar di Atas)</option>
                <option value="page">Subhalaman Bersarang (Ikon Folder)</option>
                <option value="whatsapp">Kontak Langsung WhatsApp</option>
                <option value="social">Profil Media Sosial (Ikon di Kiri)</option>
                <option value="music">Musik Favorit (Gambar di Atas)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {type === 'page' ? (
              <div className="space-y-1.5">
                <label className="text-xs text-zinc-500 block font-semibold">Direktori Subhalaman Tujuan</label>
                <select
                  required
                  value={childPageId}
                  onChange={(e) => setChildPageId(e.target.value)}
                  className="w-full bg-white border border-zinc-200 rounded-lg px-3 py-2 text-xs text-zinc-900 focus:ring-1 focus:ring-zinc-400 focus:outline-none"
                >
                  <option value="">-- Pilih Subhalaman --</option>
                  {pages
                    .filter((p) => p.slug !== 'root')
                    .map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.title} (/{p.slug})
                      </option>
                    ))}
                </select>
              </div>
            ) : (
              <div className="space-y-1.5">
                <label className="text-xs text-zinc-500 block font-semibold">
                  {type === 'whatsapp'
                    ? 'Nomor Telepon WhatsApp (contoh: 62812345678)'
                    : type === 'music'
                    ? 'URL Audio Link (.mp3)'
                    : 'URL Tujuan'}
                </label>
                <input
                  type="text"
                  required
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder={
                    type === 'whatsapp'
                      ? 'Contoh: 62812345678'
                      : type === 'music'
                      ? 'https://domain.com/lagu.mp3'
                      : 'https://contoh.com'
                  }
                  className="w-full bg-white border border-zinc-200 rounded-lg px-3 py-2 text-xs text-zinc-900 focus:ring-1 focus:ring-zinc-400 focus:outline-none font-mono"
                />
              </div>
            )}

            {/* Image thumbnail — hidden for social (brand icon auto-detected from URL) */}
            {type !== 'social' && (
            <div className="space-y-1.5">
              <label className="text-xs text-zinc-500 block font-semibold">Gambar Thumbnail / Cover Art</label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://image.png"
                  className="flex-1 bg-white border border-zinc-200 rounded-lg px-3 py-2 text-xs text-zinc-900 focus:ring-1 focus:ring-zinc-400 focus:outline-none"
                />
                <label className="cursor-pointer bg-white hover:bg-zinc-50 border border-zinc-200 p-2 rounded-lg text-zinc-500 hover:text-zinc-700 transition-colors shadow-sm animate-in fade-in">
                  <Upload className="h-4 w-4" />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
            )}
          </div>

          {/* Autoplay toggle for Music type */}
          {type === 'music' && (
            <div className="flex items-center gap-2 pt-1">
              <input
                type="checkbox"
                id={`autoplay-${link.id}`}
                checked={isAutoplay}
                onChange={(e) => setIsAutoplay(e.target.checked)}
                className="h-4 w-4 rounded border-zinc-300 text-zinc-700 focus:ring-zinc-400"
              />
              <label htmlFor={`autoplay-${link.id}`} className="text-xs text-zinc-700 font-medium select-none cursor-pointer">
                Putar musik otomatis saat halaman diakses (Autoplay Musik)
              </label>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2 border-t border-zinc-200">
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-zinc-50 border border-zinc-200 hover:bg-zinc-100 text-zinc-500 transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white disabled:opacity-50 transition-colors"
            >
              {loading ? 'Menyimpan...' : 'Simpan Perubahan'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
