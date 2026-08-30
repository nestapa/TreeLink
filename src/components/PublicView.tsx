'use client';

import { Profile, Page, LinkItem } from '@/lib/types';
import PublicLink from './PublicLink';
import { ArrowLeft, MessageSquareDot } from 'lucide-react';
import { getAppName } from '@/lib/env';

interface PublicViewProps {
  profile: Profile;
  page: Page;
  links: LinkItem[];
  username: string;
  isSubpage?: boolean;
  parentSlug?: string | null;
  isPreview?: boolean;
}

export default function PublicView({
  profile,
  page,
  links,
  username,
  isSubpage = false,
  parentSlug = null,
  isPreview = false,
}: PublicViewProps) {
  const { theme } = page;

  // Font setup
  const fontClass = {
    Inter: 'font-sans',
    Poppins: 'font-sans',
    Outfit: 'font-sans',
    'JetBrains Mono': 'font-mono',
    'Plus Jakarta Sans': 'font-sans',
    Montserrat: 'font-sans',
    'Playfair Display': 'font-serif',
    Caveat: 'font-sans',
    Quicksand: 'font-sans',
    Lora: 'font-serif',
  }[theme.font_family] || 'font-sans';

  // Apply custom CSS variable settings for typography inline
  const fontInlineStyle = theme.font_family
    ? { fontFamily: `'${theme.font_family}', -apple-system, BlinkMacSystemFont, sans-serif` }
    : {};

  // Background styling
  const bgInlineStyle: React.CSSProperties = {};
  if (theme.background_type === 'color') {
    bgInlineStyle.backgroundColor = theme.background_value;
  } else if (theme.background_type === 'gradient') {
    bgInlineStyle.backgroundImage = theme.background_value;
  } else if (theme.background_type === 'image') {
    bgInlineStyle.backgroundImage = `url(${theme.background_value})`;
    bgInlineStyle.backgroundSize = 'cover';
    bgInlineStyle.backgroundPosition = 'center';
    if (!isPreview) {
      bgInlineStyle.backgroundAttachment = 'fixed';
    }
  }

  // Filter links to only show active ones, sorted by position
  const activeLinks = links
    .filter((l) => l.is_active)
    .sort((a, b) => a.position - b.position);

  return (
    <div
      style={bgInlineStyle}
      className={`w-full flex flex-col items-center justify-between transition-all duration-500 ${fontClass} ${
        isPreview ? 'min-h-full px-4 py-6' : 'min-h-screen px-4 py-12'
      }`}
    >
      <div style={fontInlineStyle} className="w-full max-w-md flex flex-col items-center">
        {/* Back Button for Subpages */}
        {isSubpage && (
          <button
            type="button"
            onClick={() => history.back()}
            style={{
              backgroundColor: theme.button_bg,
              color: theme.button_text,
              borderColor: theme.accent_color || `${theme.button_text}20`,
            }}
            className={`self-start mb-6 flex items-center gap-1.5 px-4 py-2 text-sm font-medium border shadow-sm backdrop-blur-md transition-all hover:scale-105 active:scale-95 cursor-pointer ${
              theme.button_style === 'rounded-full' ? 'rounded-full' : 'rounded-xl'
            }`}
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Kembali</span>
          </button>
        )}

        {/* Profile Card details */}
        <div className="flex flex-col items-center text-center mt-4 mb-8 w-full">
          {/* Avatar Container */}
          <div 
            style={{ borderColor: theme.accent_color || `${theme.text_color}20` }}
            className="relative h-24 w-24 overflow-hidden rounded-full border-4 shadow-xl bg-zinc-900 mb-4 transition-transform hover:scale-105 duration-300"
          >
            {profile.avatar_url ? (
              <img
                src={profile.avatar_url}
                alt={profile.display_name || username}
                className="h-full w-full object-cover"
              />
            ) : (
              <div
                style={{ backgroundColor: theme.accent_color || '#6366f1', color: theme.button_text || '#ffffff' }}
                className="flex h-full w-full items-center justify-center font-bold text-3xl"
              >
                {(profile.display_name || username).charAt(0).toUpperCase()}
              </div>
            )}
          </div>

          {/* User Names */}
          <h1
            style={{ color: theme.text_color || '#ffffff' }}
            className="text-2xl font-bold tracking-tight mb-1"
          >
            {profile.display_name || username}
          </h1>

          {/* Page Title if nested */}
          {isSubpage && (
            <h2
              style={{ color: theme.accent_color || '#a1a1aa' }}
              className="text-sm font-semibold uppercase tracking-wider mb-2"
            >
              {page.title}
            </h2>
          )}

          {/* User Bio or description */}
          <p
            style={{ color: theme.text_color || '#d4d4d8', opacity: 0.8 }}
            className="text-sm max-w-sm px-4 leading-relaxed font-light"
          >
            {isSubpage ? (page.description || profile.bio) : (profile.bio || page.description)}
          </p>
        </div>

        {/* Dynamic list of buttons */}
        <div className="w-full flex flex-col gap-4">
          {activeLinks.length > 0 ? (
            activeLinks.map((link) => (
              <PublicLink
                key={link.id}
                link={link}
                theme={theme}
                username={username}
                isSubpage={isSubpage}
              />
            ))
          ) : (
            <div
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.03)',
                color: theme.text_color,
                borderColor: 'rgba(255, 255, 255, 0.08)',
              }}
              className="flex flex-col items-center justify-center p-8 rounded-2xl border text-center border-dashed"
            >
              <MessageSquareDot className="h-8 w-8 opacity-50 mb-2" />
              <p className="text-sm font-medium">Tidak ada tautan yang tersedia</p>
              <p className="text-xs opacity-60 mt-1">Periksa kembali nanti atau tambahkan tautan di dashboard Anda.</p>
            </div>
          )}
        </div>
      </div>

      {/* Footer Branding */}
      <footer className="mt-16 text-center select-none">
        <a
          href="/"
          style={{ color: theme.text_color || '#ffffff' }}
          className="text-xs opacity-40 hover:opacity-80 transition-all font-medium tracking-wide flex items-center gap-1.5"
        >
          <span>Dibuat dengan</span>
          <span className="font-bold tracking-tight" style={{ color: theme.accent_color || '#818cf8' }}>{getAppName()}</span>
        </a>
      </footer>
    </div>
  );
}
