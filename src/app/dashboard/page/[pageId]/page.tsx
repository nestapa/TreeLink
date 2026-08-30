'use client';

import { use, useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Page, Profile, LinkItem, ThemeConfig } from '@/lib/types';
import LinkCardEditor from '@/components/LinkCardEditor';
import ThemeCustomizer from '@/components/ThemeCustomizer';
import PhonePreview from '@/components/PhonePreview';
import {
  ArrowLeft,
  Link as LinkIcon,
  Palette,
  Eye,
  Settings,
  Plus,
  ArrowUpRight,
  Sparkles,
  CloudLightning,
  AlertCircle,
  X,
  Upload
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function PageEditor({ params }: { params: Promise<{ pageId: string }> }) {
  const { pageId } = use(params);
  const router = useRouter();
  
  const [profile, setProfile] = useState<Profile | null>(null);
  const [page, setPage] = useState<Page | null>(null);
  const [rootPage, setRootPage] = useState<Page | null>(null);
  const [links, setLinks] = useState<LinkItem[]>([]);
  const [allPages, setAllPages] = useState<Page[]>([]);
  const [loading, setLoading] = useState(true);

  // Tabs: 'links' | 'design' | 'settings'
  const [activeTab, setActiveTab] = useState<'links' | 'design' | 'settings'>('links');

  // New Link creation
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newType, setNewType] = useState<'url' | 'page' | 'whatsapp' | 'social' | 'music'>('url');
  const [newUrl, setNewUrl] = useState('');
  const [newChildPageId, setNewChildPageId] = useState('');
  const [newImageUrl, setNewImageUrl] = useState('');
  const [newIsAutoplay, setNewIsAutoplay] = useState(false);
  const [newSubpageMode, setNewSubpageMode] = useState<'select' | 'create'>('select');
  const [newSubpageTitle, setNewSubpageTitle] = useState('');
  const [newSubpageSlug, setNewSubpageSlug] = useState('');
  const [addingLink, setAddingLink] = useState(false);

  // Auto-save Theme Status
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'error'>('saved');
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const supabase = createClient();

  useEffect(() => {
    fetchPageData();
  }, [pageId]);

  const fetchPageData = async () => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/login');
        return;
      }

      // Fetch active profile
      const { data: prof } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();
      setProfile(prof);

      // Fetch target page
      const { data: activePage, error: pageErr } = await supabase
        .from('pages')
        .select('*')
        .eq('id', pageId)
        .eq('user_id', user.id)
        .single();

      if (pageErr || !activePage) {
        toast.error('Halaman tidak ditemukan atau tidak berwenang');
        router.push('/dashboard');
        return;
      }
      setPage(activePage);

      // Fetch user's pages list (for nesting dropdown)
      const { data: userPages } = await supabase
        .from('pages')
        .select('*')
        .eq('user_id', user.id);
      setAllPages(userPages || []);

      // Fetch root page for theme inheritance
      const rootPageData = (userPages || []).find((p) => p.slug === 'root') || null;
      setRootPage(rootPageData);

      // Fetch links
      const { data: linkList } = await supabase
        .from('links')
        .select('*')
        .eq('page_id', pageId)
        .order('position', { ascending: true });
      setLinks(linkList || []);
    } catch (e) {
      toast.error('Gagal memuat data penyesuai halaman');
    } finally {
      setLoading(false);
    }
  };

  // Auto-save page metadata / details
  const savePageMetadata = async (updatedPage: Page) => {
    try {
      const { error } = await supabase
        .from('pages')
        .update({
          title: updatedPage.title,
          description: updatedPage.description,
        })
        .eq('id', pageId);

      if (error) throw error;
      setPage(updatedPage);
      toast.success('Pengaturan diperbarui');
    } catch (e) {
      toast.error('Gagal menyimpan pengaturan halaman');
    }
  };

  // Triggered by Theme Customizer (with debounce auto-save)
  const handleThemeUpdate = (updatedTheme: ThemeConfig) => {
    if (!page) return;

    // Update local state instantly for the live preview mockup
    const updatedPage = { ...page, theme: updatedTheme };
    setPage(updatedPage);
    setSaveStatus('saving');

    // Debounce save operation
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    
    saveTimeoutRef.current = setTimeout(async () => {
      try {
        const { error } = await supabase
          .from('pages')
          .update({ theme: updatedTheme })
          .eq('id', pageId);

        if (error) throw error;
        setSaveStatus('saved');
      } catch (e) {
        setSaveStatus('error');
        toast.error('Gagal menyimpan konfigurasi tema secara otomatis');
      }
    }, 1200);
  };

  // Add Link
  const handleAddLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!page || !profile) return;

    if (!newTitle.trim()) {
      toast.error('Judul tautan wajib diisi');
      return;
    }

    if (newType !== 'page' && !newUrl.trim()) {
      toast.error(newType === 'music' ? 'URL file musik wajib diisi' : 'URL tujuan wajib diisi');
      return;
    }

    if (newType === 'page' && newSubpageMode === 'select' && !newChildPageId) {
      toast.error('Silakan pilih subhalaman tujuan');
      return;
    }

    if (newType === 'page' && newSubpageMode === 'create') {
      if (!newSubpageTitle.trim()) {
        toast.error('Judul subhalaman baru wajib diisi');
        return;
      }
      if (!newSubpageSlug.trim()) {
        toast.error('Slug subhalaman baru wajib diisi');
        return;
      }
    }

    setAddingLink(true);
    try {
      let finalUrl = newUrl;
      let finalChildPageId: string | null = null;

      if (newType === 'page') {
        if (newSubpageMode === 'create') {
          const cleanSlug = newSubpageSlug.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '');

          // Verify if slug is already used
          const { data: existingPage } = await supabase
            .from('pages')
            .select('id')
            .eq('user_id', profile.id)
            .eq('slug', cleanSlug)
            .maybeSingle();

          if (existingPage) {
            throw new Error(`Slug "/${cleanSlug}" sudah digunakan oleh halaman lain.`);
          }

          const { data: newPage, error: pageError } = await supabase
            .from('pages')
            .insert({
              user_id: profile.id,
              title: newSubpageTitle.trim(),
              slug: cleanSlug,
              description: `Selamat datang di direktori ${newSubpageTitle.trim()} saya!`,
            })
            .select()
            .single();

          if (pageError) throw pageError;

          // Add to local state
          setAllPages([...allPages, newPage]);
          finalChildPageId = newPage.id;
          finalUrl = newPage.slug;
        } else {
          const targetPage = allPages.find((p) => p.id === newChildPageId);
          finalChildPageId = newChildPageId;
          finalUrl = targetPage ? targetPage.slug : 'subpage';
        }
      }

      const newPos = links.length > 0 ? Math.max(...links.map((l) => l.position)) + 1 : 0;

      const { data: newLink, error } = await supabase
        .from('links')
        .insert({
          page_id: pageId,
          title: newTitle.trim(),
          type: newType,
          url: finalUrl,
          child_page_id: finalChildPageId,
          image_url: newImageUrl || null,
          position: newPos,
          is_active: true,
          is_autoplay: newType === 'music' ? newIsAutoplay : false,
        })
        .select()
        .single();

      if (error) throw error;

      toast.success('Tautan berhasil ditambahkan');
      setLinks([...links, newLink]);
      setShowAddForm(false);
      setNewTitle('');
      setNewUrl('');
      setNewChildPageId('');
      setNewImageUrl('');
      setNewIsAutoplay(false);
      setNewSubpageTitle('');
      setNewSubpageSlug('');
      setNewSubpageMode('select');
    } catch (error: any) {
      toast.error(error.message || 'Gagal menambahkan tautan');
    } finally {
      setAddingLink(false);
    }
  };

  // Update Link
  const handleLinkUpdate = async (updatedLink: LinkItem) => {
    try {
      const { error } = await supabase
        .from('links')
        .update({
          title: updatedLink.title,
          type: updatedLink.type,
          url: updatedLink.url,
          child_page_id: updatedLink.child_page_id,
          image_url: updatedLink.image_url,
          is_active: updatedLink.is_active,
          position: updatedLink.position,
        })
        .eq('id', updatedLink.id);

      if (error) throw error;
      setLinks(links.map((l) => (l.id === updatedLink.id ? updatedLink : l)));
    } catch (e) {
      toast.error('Gagal memperbarui detail tautan');
      throw e;
    }
  };

  // Delete Link
  const handleLinkDelete = async (linkId: string) => {
    try {
      const { error } = await supabase
        .from('links')
        .delete()
        .eq('id', linkId);

      if (error) throw error;
      setLinks(links.filter((l) => l.id !== linkId));
    } catch (e) {
      toast.error('Gagal menghapus tautan');
      throw e;
    }
  };

  // Swap Positions
  const handleMoveLink = async (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= links.length) return;

    const newLinks = [...links];
    const tempPos = newLinks[index].position;
    newLinks[index].position = newLinks[targetIndex].position;
    newLinks[targetIndex].position = tempPos;

    // Sort locally first
    const sortedLinks = newLinks.sort((a, b) => a.position - b.position);
    setLinks(sortedLinks);

    // Save positions to Supabase
    try {
      await Promise.all([
        supabase.from('links').update({ position: sortedLinks[index].position }).eq('id', sortedLinks[index].id),
        supabase.from('links').update({ position: sortedLinks[targetIndex].position }).eq('id', sortedLinks[targetIndex].id),
      ]);
    } catch (e) {
      toast.error('Gagal menyimpan posisi tautan');
    }
  };

  // Image Upload helper for direct New Link Form
  const handleImageUrlUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const toastId = toast.loading('Mengunggah thumbnail...');
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const fileExt = file.name.split('.').pop();
      const filePath = `${user.id}/${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('linktree-images')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('linktree-images')
        .getPublicUrl(filePath);

      setNewImageUrl(publicUrl);
      toast.success('Thumbnail berhasil diunggah!', { id: toastId });
    } catch (error: any) {
      toast.error(error.message || 'Pengunggahan gagal', { id: toastId });
    }
  };

  if (loading || !page || !profile) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[400px]">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-zinc-900 border-t-transparent"></div>
      </div>
    );
  }

  const isRoot = page.slug === 'root';
  const publicUrlPath = isRoot ? `/${profile.username}` : `/${profile.username}/${page.slug}`;

  return (
    <div className="flex-1 flex flex-col lg:flex-row items-start bg-zinc-50 text-zinc-900">
      {/* LEFT: Editor Panel (60%) */}
      <div className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* Back and Page Name */}
        <div className="flex items-center justify-between border-b border-zinc-200 pb-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => router.back()}
              className="p-2 rounded-lg bg-white border border-zinc-200 text-zinc-500 hover:text-zinc-800 hover:bg-zinc-50 transition-colors shadow-sm cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="text-xl font-bold tracking-tight text-zinc-800">{page.title}</h1>
                <span className="text-[10px] font-mono text-zinc-500">/{isRoot ? 'root' : page.slug}</span>
              </div>
              <p className="text-xs text-zinc-500 mt-0.5">Sesuaikan tautan, tema, dan elemen visual.</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Auto-save indicators */}
            {activeTab === 'design' && (
              <div className="text-xs text-zinc-500 mr-2 flex items-center gap-1 font-medium select-none">
                {saveStatus === 'saving' && (
                  <>
                    <div className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse" />
                    <span>Menyimpan otomatis...</span>
                  </>
                )}
                {saveStatus === 'saved' && (
                  <>
                    <div className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    <span>Tema Disimpan</span>
                  </>
                )}
                {saveStatus === 'error' && (
                  <>
                    <div className="h-1.5 w-1.5 rounded-full bg-red-500" />
                    <span>Gagal Menyimpan</span>
                  </>
                )}
              </div>
            )}
            
            <a
              href={publicUrlPath}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-200 bg-white text-xs font-semibold text-zinc-600 hover:text-zinc-800 transition-colors shadow-sm"
            >
              <span>Pratinjau Live</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        {/* Tab Selection */}
        <div className="grid grid-cols-3 border-b border-zinc-200">
          <button
            onClick={() => setActiveTab('links')}
            className={`flex justify-center items-center gap-1.5 pb-3 px-2 sm:px-4 text-sm font-semibold border-b-2 transition-all ${
              activeTab === 'links'
                ? 'border-zinc-900 text-zinc-900 font-bold'
                : 'border-transparent text-zinc-500 hover:text-zinc-800'
            }`}
          >
            <LinkIcon className="h-5 w-5 sm:h-4 sm:w-4" />
            <span className="hidden sm:inline">Pengelola Tautan</span>
          </button>
          <button
            onClick={() => setActiveTab('design')}
            className={`flex justify-center items-center gap-1.5 pb-3 px-2 sm:px-4 text-sm font-semibold border-b-2 transition-all ${
              activeTab === 'design'
                ? 'border-zinc-900 text-zinc-900 font-bold'
                : 'border-transparent text-zinc-500 hover:text-zinc-800'
            }`}
          >
            <Palette className="h-5 w-5 sm:h-4 sm:w-4" />
            <span className="hidden sm:inline">Tema & Gaya</span>
          </button>
          <button
            onClick={() => setActiveTab('settings')}
            className={`flex justify-center items-center gap-1.5 pb-3 px-2 sm:px-4 text-sm font-semibold border-b-2 transition-all ${
              activeTab === 'settings'
                ? 'border-zinc-900 text-zinc-900 font-bold'
                : 'border-transparent text-zinc-500 hover:text-zinc-800'
            }`}
          >
            <Settings className="h-5 w-5 sm:h-4 sm:w-4" />
            <span className="hidden sm:inline">Detail Halaman</span>
          </button>
        </div>

        {/* Tab Contents */}
        <div className="bg-white border border-zinc-200 rounded-2xl p-6 min-h-[400px] shadow-sm">
          {/* Tab: Link lists manager */}
          {activeTab === 'links' && (
            <div className="space-y-6">
              {/* Create Link Card */}
              {!showAddForm ? (
                <button
                  onClick={() => setShowAddForm(true)}
                  className="w-full flex items-center justify-center gap-1.5 py-4 border border-dashed border-zinc-300 rounded-xl bg-zinc-50/50 hover:bg-zinc-50 text-zinc-700 hover:text-indigo-700 font-semibold text-sm transition-all"
                >
                  <Plus className="h-4 w-4" />
                  <span>Tambah Tombol Tautan Kustom</span>
                </button>
              ) : (
                <form
                  onSubmit={handleAddLink}
                  className="bg-white border border-zinc-200 rounded-xl p-5 space-y-4 shadow-sm animate-in fade-in slide-in-from-top-4 duration-300"
                >
                  <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
                    <h3 className="text-sm font-bold text-zinc-800 flex items-center gap-1.5">
                      <Sparkles className="h-4 w-4 text-zinc-700 animate-pulse" />
                      <span>Buat Tautan Baru</span>
                    </h3>
                    <button
                      type="button"
                      onClick={() => setShowAddForm(false)}
                      className="p-1 rounded text-zinc-400 hover:text-zinc-600 transition-colors"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs text-zinc-600 font-semibold block">Judul Tautan</label>
                      <input
                        type="text"
                        required
                        value={newTitle}
                        onChange={(e) => setNewTitle(e.target.value)}
                        placeholder="misal: Situs Web Saya / Kontak WhatsApp"
                        className="w-full bg-white border border-zinc-200 rounded-lg px-3 py-2 text-sm text-zinc-900 focus:ring-1 focus:ring-zinc-400 focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs text-zinc-600 font-semibold block">Tipe Tautan</label>
                      <select
                        value={newType}
                        onChange={(e) => {
                          setNewType(e.target.value as any);
                          setNewUrl('');
                          setNewChildPageId('');
                          setNewIsAutoplay(false);
                        }}
                        className="w-full bg-white border border-zinc-200 rounded-lg px-3 py-2 text-sm text-zinc-900 focus:ring-1 focus:ring-zinc-400 focus:outline-none"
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
                    {newType === 'page' ? (
                      <div className="space-y-1.5 sm:col-span-2 bg-zinc-50/50 border border-zinc-200/60 p-4 rounded-xl">
                        <label className="text-xs text-zinc-500 font-semibold block mb-2">Konfigurasi Subhalaman Tujuan</label>
                        
                        {/* Tab toggle for mode */}
                        <div className="flex border border-zinc-200 rounded-lg overflow-hidden text-xs w-full max-w-xs bg-white mb-4 shadow-sm">
                          <button
                            type="button"
                            onClick={() => setNewSubpageMode('select')}
                            className={`flex-1 py-1.5 font-semibold text-center transition-colors ${
                              newSubpageMode === 'select' ? 'bg-zinc-100 text-zinc-900 font-bold' : 'text-zinc-500 hover:text-zinc-700'
                            }`}
                          >
                            Pilih dari Daftar
                          </button>
                          <button
                            type="button"
                            onClick={() => setNewSubpageMode('create')}
                            className={`flex-1 py-1.5 font-semibold text-center transition-colors ${
                              newSubpageMode === 'create' ? 'bg-zinc-100 text-zinc-900 font-bold' : 'text-zinc-500 hover:text-zinc-700'
                            }`}
                          >
                            Buat Baru
                          </button>
                        </div>

                        {newSubpageMode === 'select' ? (
                          <div className="space-y-1.5">
                            <select
                              required={newSubpageMode === 'select'}
                              value={newChildPageId}
                              onChange={(e) => setNewChildPageId(e.target.value)}
                              className="w-full bg-white border border-zinc-200 rounded-lg px-3 py-2 text-sm text-zinc-900 focus:ring-1 focus:ring-zinc-400 focus:outline-none"
                            >
                              <option value="">-- Pilih Subhalaman --</option>
                              {allPages
                                .filter((p) => p.slug !== 'root' && p.id !== pageId)
                                .map((p) => (
                                  <option key={p.id} value={p.id}>
                                    {p.title} (/{p.slug})
                                  </option>
                                ))}
                            </select>
                            {allPages.filter((p) => p.slug !== 'root' && p.id !== pageId).length === 0 && (
                              <p className="text-[10px] text-amber-600 flex items-center gap-1 mt-1">
                                <AlertCircle className="h-3 w-3 shrink-0" />
                                <span>Tidak ada subhalaman. Pilih "Buat Baru" untuk membuat subhalaman secara langsung!</span>
                              </p>
                            )}
                          </div>
                        ) : (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div className="space-y-1.5">
                              <label className="text-[11px] text-zinc-600 font-medium block">Judul Subhalaman</label>
                              <input
                                type="text"
                                required={newSubpageMode === 'create'}
                                value={newSubpageTitle}
                                onChange={(e) => {
                                  setNewSubpageTitle(e.target.value);
                                  const sug = e.target.value
                                    .toLowerCase()
                                    .replace(/[^a-z0-9\s-]/g, '')
                                    .replace(/\s+/g, '-');
                                  setNewSubpageSlug(sug);
                                }}
                                placeholder="misal: Proyek Saya"
                                className="w-full bg-white border border-zinc-200 rounded-lg px-3 py-1.5 text-xs text-zinc-900 focus:ring-1 focus:ring-zinc-400 focus:outline-none"
                              />
                            </div>
                            <div className="space-y-1.5">
                              <label className="text-[11px] text-zinc-600 font-medium block">Slug URL Subhalaman</label>
                              <input
                                type="text"
                                required={newSubpageMode === 'create'}
                                value={newSubpageSlug}
                                onChange={(e) => setNewSubpageSlug(e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, ''))}
                                placeholder="misal: proyek"
                                className="w-full bg-white border border-zinc-200 rounded-lg px-3 py-1.5 text-xs text-zinc-900 focus:ring-1 focus:ring-zinc-400 focus:outline-none font-mono"
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-1.5">
                        <label className="text-xs text-zinc-600 font-semibold block">
                          {newType === 'whatsapp'
                            ? 'Nomor Telepon WhatsApp (contoh: 62812345678)'
                            : newType === 'music'
                            ? 'URL Audio Link (.mp3)'
                            : 'URL Tujuan'}
                        </label>
                        <input
                          type="text"
                          required
                          value={newUrl}
                          onChange={(e) => setNewUrl(e.target.value)}
                          placeholder={
                            newType === 'whatsapp'
                              ? '628123...'
                              : newType === 'music'
                              ? 'https://domain.com/musik.mp3'
                              : 'https://...'
                          }
                          className="w-full bg-white border border-zinc-200 rounded-lg px-3 py-2 text-sm text-zinc-900 focus:ring-1 focus:ring-zinc-400 focus:outline-none font-mono"
                        />
                      </div>
                    )}

                    {/* image picker — hidden for social (brand icon auto-detected from URL) */}
                    {newType !== 'page' && newType !== 'social' && (
                      <div className="space-y-1.5">
                        <label className="text-xs text-zinc-600 font-semibold block">Gambar Thumbnail / Cover Art</label>
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={newImageUrl}
                            onChange={(e) => setNewImageUrl(e.target.value)}
                            placeholder="https://image.png"
                            className="flex-1 bg-white border border-zinc-200 rounded-lg px-3 py-2 text-sm text-zinc-900 focus:ring-1 focus:ring-zinc-400 focus:outline-none"
                          />
                          <label className="cursor-pointer bg-white hover:bg-zinc-50 border border-zinc-200 p-2 rounded-lg text-zinc-500 hover:text-zinc-700 transition-colors shadow-sm">
                            <Upload className="h-4 w-4" />
                            <input
                              type="file"
                              accept="image/*"
                              onChange={handleImageUrlUpload}
                              className="hidden"
                            />
                          </label>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Autoplay toggle for Music type */}
                  {newType === 'music' && (
                    <div className="flex items-center gap-2 pt-1">
                      <input
                        type="checkbox"
                        id="new-autoplay"
                        checked={newIsAutoplay}
                        onChange={(e) => setNewIsAutoplay(e.target.checked)}
                        className="h-4 w-4 rounded border-zinc-300 text-zinc-700 focus:ring-zinc-400"
                      />
                      <label htmlFor="new-autoplay" className="text-xs text-zinc-750 font-medium select-none cursor-pointer">
                        Putar musik otomatis saat halaman diakses (Autoplay Musik)
                      </label>
                    </div>
                  )}

                  <div className="flex justify-end gap-2 pt-2 border-t border-zinc-100">
                    <button
                      type="button"
                      onClick={() => setShowAddForm(false)}
                      className="px-4 py-2 text-xs font-semibold rounded-lg bg-zinc-50 border border-zinc-200 hover:bg-zinc-100 text-zinc-500 transition-colors"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      disabled={
                        addingLink ||
                        (newType === 'page' && newSubpageMode === 'select' && !newChildPageId) ||
                        (newType === 'page' && newSubpageMode === 'create' && (!newSubpageTitle || !newSubpageSlug))
                      }
                      className="px-4 py-2 text-xs font-semibold rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white disabled:opacity-50 transition-colors"
                    >
                      {addingLink ? 'Menambahkan...' : 'Buat Tautan'}
                    </button>
                  </div>
                </form>
              )}

              {/* Links Editor Cards List */}
              <div className="space-y-4">
                {links.length > 0 ? (
                  links.map((link, index) => (
                    <LinkCardEditor
                      key={link.id}
                      link={link}
                      pages={allPages}
                      onUpdate={handleLinkUpdate}
                      onDelete={handleLinkDelete}
                      onMoveUp={() => handleMoveLink(index, 'up')}
                      onMoveDown={() => handleMoveLink(index, 'down')}
                      isFirst={index === 0}
                      isLast={index === links.length - 1}
                    />
                  ))
                ) : (
                  <div className="border border-dashed border-zinc-200 bg-zinc-50/50 rounded-2xl p-12 text-center text-zinc-500">
                    <LinkIcon className="h-8 w-8 mx-auto opacity-40 mb-2" />
                    <p className="font-semibold text-sm">Belum ada tautan yang ditambahkan ke halaman ini</p>
                    <p className="text-xs opacity-60 mt-1">Ketuk tombol di atas untuk menambahkan tautan pertama Anda!</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Tab Contents: Design / Theme Customizer */}
          {activeTab === 'design' && (
            <div className="bg-zinc-50/30 border border-zinc-200 rounded-2xl p-6 space-y-6">
              {!isRoot && (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-white border border-zinc-200 rounded-xl shadow-sm">
                  <div className="space-y-0.5 text-left">
                    <h4 className="text-sm font-bold text-zinc-800">Skema Desain Subhalaman</h4>
                    <p className="text-xs text-zinc-500">Pilih apakah subhalaman ini mengikuti tema utama atau didesain sendiri.</p>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleThemeUpdate({ ...page.theme, inherit_theme: true })}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-all cursor-pointer ${
                        page.theme?.inherit_theme !== false
                          ? 'bg-zinc-50 border-zinc-200 text-zinc-700 shadow-sm'
                          : 'bg-white border-zinc-200 text-zinc-600 hover:bg-zinc-50'
                      }`}
                    >
                      Warisi Utama
                    </button>
                    <button
                      type="button"
                      onClick={() => handleThemeUpdate({ ...page.theme, inherit_theme: false })}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-all cursor-pointer ${
                        page.theme?.inherit_theme === false
                          ? 'bg-zinc-50 border-zinc-200 text-zinc-700 shadow-sm'
                          : 'bg-white border-zinc-200 text-zinc-600 hover:bg-zinc-50'
                      }`}
                    >
                      Tema Kustom
                    </button>
                  </div>
                </div>
              )}

              {isRoot || page.theme?.inherit_theme === false ? (
                <ThemeCustomizer theme={page.theme} onUpdate={handleThemeUpdate} />
              ) : (
                <div className="flex flex-col items-center text-center py-6 gap-4">
                  <div className="h-14 w-14 rounded-2xl bg-zinc-50 border border-zinc-200 flex items-center justify-center">
                    <Palette className="h-7 w-7 text-zinc-700" />
                  </div>
                  <div>
                    <h3 className="font-bold text-zinc-800 text-base mb-1">Tema Diwariskan dari Halaman Utama</h3>
                    <p className="text-sm text-zinc-500 max-w-sm leading-relaxed">
                      Subhalaman ini otomatis menggunakan tema yang sama dengan halaman utama Anda.
                      Untuk mengubah tema, pergi ke editor <strong>Halaman Utama (Root)</strong>.
                    </p>
                  </div>
                  {rootPage && (
                    <Link
                      href={`/dashboard/page/${rootPage.id}`}
                      className="flex items-center gap-2 px-5 py-2.5 bg-zinc-900 hover:bg-zinc-800 text-white font-semibold text-sm rounded-xl transition-all shadow-md shadow-zinc-900/10"
                    >
                      <Palette className="h-4 w-4" />
                      <span>Edit Tema di Halaman Utama</span>
                    </Link>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Tab Contents: Settings / Page Details */}
          {activeTab === 'settings' && (
            <div className="bg-zinc-50/30 border border-zinc-200 rounded-2xl p-6 space-y-4">
              <h3 className="text-sm font-bold text-zinc-800">Pengaturan Metadata Halaman</h3>
              
              {isRoot ? (
                <div className="space-y-3 py-2">
                  <p className="text-xs text-zinc-500 leading-relaxed">
                    Halaman ini adalah <strong>Halaman Utama (Root)</strong>. Judul tampilan, foto profil, dan biografi Anda dikelola secara terpusat melalui halaman <strong>Pengaturan Profil</strong> agar konsisten di seluruh platform.
                  </p>
                  <div className="pt-2">
                    <Link
                      href="/dashboard/settings"
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold rounded-lg transition-colors"
                    >
                      Ke Pengaturan Profil
                    </Link>
                  </div>
                </div>
              ) : (
                <form onSubmit={handlePageUpdate} className="space-y-4">
                  <div className="space-y-1.5 text-left">
                    <label className="text-xs text-zinc-600 font-semibold">Judul Halaman</label>
                    <input
                      type="text"
                      required
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      placeholder="Contoh: Projek Saya"
                      className="w-full bg-white border border-zinc-200 rounded-lg px-3 py-2 text-sm text-zinc-900 focus:ring-1 focus:ring-zinc-400 focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5 text-left">
                    <label className="text-xs text-zinc-600 font-semibold">Deskripsi / Sub-judul Halaman</label>
                    <textarea
                      value={editDescription}
                      onChange={(e) => setEditDescription(e.target.value)}
                      placeholder="Tulis biografi singkat atau keterangan subhalaman ini..."
                      rows={3}
                      className="w-full bg-white border border-zinc-200 rounded-lg px-3 py-2 text-sm text-zinc-900 focus:ring-1 focus:ring-zinc-400 focus:outline-none resize-none"
                    />
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={saveStatus === 'saving'}
                      className="px-4 py-2 text-xs font-semibold rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white disabled:opacity-50 transition-colors cursor-pointer"
                    >
                      Simpan Detail Subhalaman
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>
      </div>

      {/* RIGHT: Sticky phone preview panel (fixed to viewport height) */}
      <div className="hidden lg:flex w-[420px] shrink-0 sticky top-16 h-[calc(100vh-4rem)] overflow-y-auto border-l border-zinc-200 bg-zinc-50/50 p-8 items-center justify-center">
        <PhonePreview
          profile={profile}
          page={isRoot ? page : (rootPage && page.theme?.inherit_theme !== false ? { ...page, theme: rootPage.theme } : page)}
          links={links}
          username={profile.username}
        />
      </div>
    </div>
  );
}
