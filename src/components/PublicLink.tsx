'use client';

import { LinkItem, ThemeConfig } from '@/lib/types';
import { createClient } from '@/lib/supabase/client';
import {
  ExternalLink,
  FolderTree,
  Globe,
  ArrowRight,
  Play,
  Pause,
  Music
} from 'lucide-react';
import { useRef, useEffect, useState } from 'react';

interface PublicLinkProps {
  link: LinkItem;
  theme: ThemeConfig;
  username: string;
  isSubpage?: boolean;
}

export default function PublicLink({ link, theme, username, isSubpage = false }: PublicLinkProps) {
  const supabase = createClient();
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  // Social brand icon — colored SVG matching each platform's brand identity
  const getSocialIcon = (url: string | null) => {
    if (!url) return <Globe className="h-5 w-5" style={{ color: theme.button_text }} />;
    const n = url.toLowerCase();

    // Instagram — gradient purple/pink (simplified solid)
    if (n.includes('instagram.com')) return (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none">
        <defs>
          <linearGradient id="ig" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#f09433" />
            <stop offset="25%" stopColor="#e6683c" />
            <stop offset="50%" stopColor="#dc2743" />
            <stop offset="75%" stopColor="#cc2366" />
            <stop offset="100%" stopColor="#bc1888" />
          </linearGradient>
        </defs>
        <rect x="2" y="2" width="20" height="20" rx="5" fill="url(#ig)" />
        <rect x="2" y="2" width="20" height="20" rx="5" fill="none" stroke="none" />
        <circle cx="12" cy="12" r="4" fill="none" stroke="white" strokeWidth="2" />
        <circle cx="17.5" cy="6.5" r="1.2" fill="white" />
      </svg>
    );

    // YouTube — red
    if (n.includes('youtube.com') || n.includes('youtu.be')) return (
      <svg viewBox="0 0 24 24" className="h-5 w-5">
        <rect x="1" y="5" width="22" height="14" rx="4" fill="#FF0000" />
        <polygon points="10,9 10,15 16,12" fill="white" />
      </svg>
    );

    // X / Twitter — black
    if (n.includes('twitter.com') || n.includes('x.com')) return (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" style={{ color: theme.button_text }}>
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.73-8.835L2.25 2.25h6.977l4.26 5.632zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    );

    // Facebook — blue
    if (n.includes('facebook.com') || n.includes('fb.com')) return (
      <svg viewBox="0 0 24 24" className="h-5 w-5">
        <rect width="24" height="24" rx="4" fill="#1877F2" />
        <path d="M16 8h-2a1 1 0 0 0-1 1v2h3l-.5 3H13v7h-3v-7H8v-3h2V9a4 4 0 0 1 4-4h2v3z" fill="white" />
      </svg>
    );

    // TikTok — black with teal/red
    if (n.includes('tiktok.com')) return (
      <svg viewBox="0 0 24 24" className="h-5 w-5">
        <rect width="24" height="24" rx="4" fill="#010101" />
        <path d="M19 7.5a4.5 4.5 0 0 1-3.5-1.7V15a5 5 0 1 1-3-4.58V13a2 2 0 1 0 1 1.73V3h3a4.5 4.5 0 0 0 2.5 4.5z" fill="white" />
      </svg>
    );

    // LinkedIn — blue
    if (n.includes('linkedin.com')) return (
      <svg viewBox="0 0 24 24" className="h-5 w-5">
        <rect width="24" height="24" rx="4" fill="#0A66C2" />
        <path d="M6 9h3v10H6zm1.5-4.5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zM11 9h3v1.4A3.5 3.5 0 0 1 17 9c2.8 0 4 1.8 4 4.5V19h-3v-5c0-1.3-.5-2-1.6-2-1.2 0-2.4.8-2.4 2.5V19h-3z" fill="white" />
      </svg>
    );

    // GitHub — dark
    if (n.includes('github.com')) return (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" style={{ color: theme.button_text }}>
        <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0 0 22 12.017C22 6.484 17.522 2 12 2z" />
      </svg>
    );

    // WhatsApp — green brand (but respects theme for the icon color via background)
    if (n.includes('wa.me') || n.includes('whatsapp.com')) return (
      <svg viewBox="0 0 24 24" className="h-5 w-5">
        <circle cx="12" cy="12" r="10" fill="#25D366" />
        <path d="M17.5 14.4c-.3-.1-1.6-.8-1.9-.9-.3-.1-.4-.1-.6.1-.2.2-.6.9-.8 1-.1.2-.3.2-.6.1-.3-.1-1.3-.5-2.5-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.4-.5c.1-.1.2-.3.3-.4.1-.1.1-.3 0-.4-.1-.1-.6-1.4-.8-1.9-.2-.5-.4-.4-.6-.4H8c-.2 0-.5.1-.7.3-.3.3-1 1-1 2.4s1 2.8 1.2 3c.2.2 2 3 4.9 4.2.7.3 1.2.5 1.6.6.7.2 1.3.2 1.8.1.5-.1 1.6-.7 1.8-1.3.2-.6.2-1.1.1-1.3-.1-.1-.2-.2-.5-.3z" fill="white" />
      </svg>
    );

    // Telegram — blue
    if (n.includes('t.me') || n.includes('telegram')) return (
      <svg viewBox="0 0 24 24" className="h-5 w-5">
        <circle cx="12" cy="12" r="10" fill="#2CA5E0" />
        <path d="M17.5 7.5l-2.3 10.8c-.2.8-.7 1-1.3.6l-3.5-2.6-1.7 1.6c-.2.2-.4.3-.7.3l.2-3.7 5.8-5.3c.3-.2-.1-.4-.4-.2L7 14.3 3.6 13.2c-.8-.3-.8-.8.2-1.1l12.8-4.9c.7-.3 1.2.2.9 1.3z" fill="white" />
      </svg>
    );

    // Pinterest — red
    if (n.includes('pinterest.com')) return (
      <svg viewBox="0 0 24 24" className="h-5 w-5">
        <circle cx="12" cy="12" r="10" fill="#E60023" />
        <path d="M12 3a9 9 0 0 0-3.3 17.4c-.1-.7-.1-1.8.1-2.6l1.1-4.7s-.3-.6-.3-1.4c0-1.3.8-2.3 1.7-2.3.8 0 1.2.6 1.2 1.4 0 .8-.5 2.1-.8 3.2-.2 1 .5 1.7 1.4 1.7 1.7 0 2.9-1.8 2.9-4.3 0-2.3-1.6-3.8-3.9-3.8-2.7 0-4.2 2-4.2 4.1 0 .8.3 1.7.7 2.1.1.1.1.2.1.3l-.3 1c-.1.2-.2.3-.4.2-1.4-.7-2.3-2.7-2.3-4.3 0-3.5 2.5-6.7 7.2-6.7 3.8 0 6.7 2.7 6.7 6.2 0 3.7-2.3 6.7-5.6 6.7-1.1 0-2.1-.6-2.4-1.2l-.7 2.6c-.3 1-.9 2-1.3 2.7A9 9 0 1 0 12 3z" fill="white" />
      </svg>
    );

    // Snapchat — yellow
    if (n.includes('snapchat.com')) return (
      <svg viewBox="0 0 24 24" className="h-5 w-5">
        <rect width="24" height="24" rx="4" fill="#FFFC00" />
        <path d="M12 3c-2.7 0-4.5 2-4.5 4.7v.8c-.3.1-.8.3-1.4.3-.3 0-.5.2-.5.4 0 .4.5.7 1.2.8-.1.3-.3.7-.6 1-.5.6-1.2 1-2.2 1.3-.2.1-.3.2-.3.4s.2.4.5.5c.8.2 1.3.4 1.5.8.1.2.3.3.5.3s.4-.1.7-.2c.4-.2.9-.3 1.5-.3.3 0 .6 0 1 .2.8.5 1.4 1 2.1 1 .7 0 1.3-.5 2.1-1 .4-.2.7-.2 1-.2.6 0 1.1.1 1.5.3.3.1.5.2.7.2s.4-.1.5-.3c.2-.4.7-.6 1.5-.8.3-.1.5-.3.5-.5s-.1-.3-.3-.4c-1-.3-1.7-.7-2.2-1.3-.3-.3-.5-.7-.6-1 .7-.1 1.2-.4 1.2-.8 0-.2-.2-.4-.5-.4-.6 0-1.1-.2-1.4-.3v-.8C16.5 5 14.7 3 12 3z" fill="#1A1A1A" />
      </svg>
    );

    // Discord — purple/indigo
    if (n.includes('discord.com') || n.includes('discord.gg')) return (
      <svg viewBox="0 0 24 24" className="h-5 w-5">
        <rect width="24" height="24" rx="4" fill="#5865F2" />
        <path d="M19.3 5.4A17.4 17.4 0 0 0 15 4c-.2.3-.4.8-.5 1.1a16.2 16.2 0 0 0-5 0C9.4 4.8 9.2 4.3 9 4a17.4 17.4 0 0 0-4.3 1.4C2.4 9.2 1.8 13 2.1 16.7c1.8 1.3 3.5 2.1 5.1 2.6.4-.6.8-1.2 1.1-1.8-.6-.2-1.2-.5-1.7-.9l.4-.3c3.3 1.5 6.8 1.5 10.1 0l.4.3c-.5.3-1.1.7-1.7.9.3.6.7 1.2 1.1 1.8 1.6-.5 3.3-1.3 5.1-2.6.4-4.3-.7-8-2.7-11.3zM8.9 14.4c-1 0-1.8-.9-1.8-2.1s.8-2.1 1.8-2.1 1.8.9 1.8 2.1-.8 2.1-1.8 2.1zm6.2 0c-1 0-1.8-.9-1.8-2.1s.8-2.1 1.8-2.1 1.8.9 1.8 2.1-.8 2.1-1.8 2.1z" fill="white" />
      </svg>
    );

    // Spotify — green
    if (n.includes('spotify.com') || n.includes('open.spotify')) return (
      <svg viewBox="0 0 24 24" className="h-5 w-5">
        <circle cx="12" cy="12" r="10" fill="#1DB954" />
        <path d="M16.7 10.8c-2.8-1.7-7.4-1.8-10.1-1-.4.1-.8-.1-.9-.6-.1-.4.1-.8.6-.9 3-.9 8-.7 11.2 1.1.4.2.5.7.3 1.1-.2.3-.7.4-1.1.3zM16.5 13.1c-.2.3-.6.5-.9.3-2.3-1.4-5.9-1.8-8.6-1-.4.1-.8-.1-.9-.5-.1-.4.1-.8.5-.9 3.1-.9 7-.5 9.6 1.1.4.3.5.6.3 1zM15.4 15.4c-.2.2-.5.4-.8.2-2-1.2-4.5-1.5-7.5-.8-.3.1-.6-.1-.7-.4-.1-.3.1-.6.4-.7 3.2-.7 6-.4 8.2.9.3.2.5.5.4.8z" fill="white" />
      </svg>
    );

    // SoundCloud — orange
    if (n.includes('soundcloud.com')) return (
      <svg viewBox="0 0 24 24" className="h-5 w-5">
        <rect width="24" height="24" rx="4" fill="#FF5500" />
        <path d="M2 14.5c0 1.4 1 2.5 2.3 2.5H18c1.7 0 3-1.4 3-3.1 0-1.5-1-2.8-2.4-3-.1-2.1-1.8-3.9-3.9-3.9-.8 0-1.6.2-2.2.6A5 5 0 0 0 9 9c-.2 0-.5 0-.7.1C7.5 7.8 6.3 7 4.9 7 3.3 7 2 8.4 2 10.1v4.4z" fill="white" />
      </svg>
    );

    // Twitch — purple
    if (n.includes('twitch.tv')) return (
      <svg viewBox="0 0 24 24" className="h-5 w-5">
        <rect width="24" height="24" rx="4" fill="#9146FF" />
        <path d="M7 3L4 6v13h5v3l3-3h3l5-5V3H7zm9 10l-2.5 2.5H11l-2 2v-2H6V5h10v8zM15 8h-2v4h2V8zm-3.5 0H9.5v4H11.5V8z" fill="white" />
      </svg>
    );

    // Behance — blue
    if (n.includes('behance.net')) return (
      <svg viewBox="0 0 24 24" className="h-5 w-5">
        <rect width="24" height="24" rx="4" fill="#1769FF" />
        <path d="M9.5 7H5v10h4.5c2 0 3.5-1 3.5-3 0-1.1-.5-2-1.4-2.5.7-.5 1.1-1.3 1.1-2.2C12.7 7.9 11.3 7 9.5 7zm-.4 4H7V9h2.1c.7 0 1.2.3 1.2 1s-.5 1-1.2 1zm.2 4H7v-2.5h2.3c.8 0 1.4.4 1.4 1.2 0 .9-.6 1.3-1.4 1.3zM19 8.5h-5v1.5h5V8.5zM16.5 10.7c-1.7 0-3 1.3-3 3s1.3 3 3 3 2.5-.9 2.8-2.2h-1.5c-.2.5-.7.7-1.3.7-.7 0-1.3-.4-1.4-1.2h4.4c0-.1 0-.3 0-.5 0-1.7-1.3-2.8-3-2.8zm-1.4 2.3c.2-.7.7-1 1.4-1s1.2.3 1.3 1h-2.7z" fill="white" />
      </svg>
    );

    // Dribbble — pink
    if (n.includes('dribbble.com')) return (
      <svg viewBox="0 0 24 24" className="h-5 w-5">
        <circle cx="12" cy="12" r="10" fill="#EA4C89" />
        <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm6.6 4.8c1.1 1.4 1.8 3 1.9 4.8-2.7-.6-5.3-.5-7.8.2-.2-.5-.4-1-.7-1.5 2.5-1 4.9-2.4 6.6-3.5zM12 4c1.9 0 3.7.6 5.1 1.7-1.6 1-3.9 2.3-6.2 3.2-.9-1.7-2-3.3-3.2-4.4A8.4 8.4 0 0 1 12 4zM5.9 5.7c1.2 1 2.3 2.6 3.3 4.3-2.1.5-4.4.7-6.6.7A8.5 8.5 0 0 1 5.9 5.7zM3.6 12v-.3c2.5 0 5-.2 7.3-.8.2.4.4.9.5 1.3-2.5.7-4.7 2.2-6.5 4.2A8.4 8.4 0 0 1 3.6 12zm2.7 6c1.7-2 3.9-3.3 6.3-4 .6 1.7 1 3.5 1.1 5.3A8.5 8.5 0 0 1 6.3 18zm8.5 1.9c-.1-1.7-.5-3.4-1.1-5 2.2-.6 4.5-.6 6.7 0a8.5 8.5 0 0 1-5.6 5z" fill="white" opacity=".5" />
      </svg>
    );

    // Medium — black
    if (n.includes('medium.com')) return (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" style={{ color: theme.button_text }}>
        <path d="M13.54 12a6.8 6.8 0 0 1-6.77 6.82A6.8 6.8 0 0 1 0 12a6.8 6.8 0 0 1 6.77-6.82A6.8 6.8 0 0 1 13.54 12zm7.42 0c0 3.54-1.51 6.42-3.38 6.42-1.87 0-3.39-2.88-3.39-6.42s1.52-6.42 3.39-6.42 3.38 2.88 3.38 6.42M24 12c0 3.17-.53 5.75-1.19 5.75-.66 0-1.19-2.58-1.19-5.75s.53-5.75 1.19-5.75C23.47 6.25 24 8.83 24 12z" />
      </svg>
    );

    // Fallback — globe icon
    return <Globe className="h-5 w-5" style={{ color: theme.button_text }} />;
  };

  const handleClick = async () => {
    try {
      await supabase.rpc('increment_link_clicks', { link_id: link.id });
    } catch (e) {
      console.error('Error incrementing click:', e);
    }
  };

  // Autoplay handler for music card
  useEffect(() => {
    if (link.type === 'music' && link.is_autoplay && audioRef.current) {
      const playPromise = audioRef.current.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            setIsPlaying(true);
          })
          .catch((err) => {
            console.log('Autoplay was prevented by browser policies:', err);
          });
      }
    }
  }, [link.type, link.is_autoplay]);

  const togglePlay = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play()
        .then(() => {
          setIsPlaying(true);
          handleClick();
        })
        .catch(err => {
          console.error('Failed to play audio:', err);
        });
    }
  };

  const buttonStyleClass = {
    'rounded-none': 'rounded-none',
    'rounded-md': 'rounded-lg',
    'rounded-xl': 'rounded-2xl',
    'rounded-full': 'rounded-full',
  }[theme.button_style || 'rounded-xl'];

  const inlineStyles: React.CSSProperties = {
    backgroundColor: theme.button_bg,
    color: theme.button_text,
    borderColor: theme.accent_color || `${theme.button_text}20`,
  };

  const borderClass = theme.button_border || 'border border-zinc-200 shadow-sm';

  // ----------------------------------------------------
  // CARD TYPE 4: MUSIC CARD (Cover Image on top, Title at bottom)
  // ----------------------------------------------------
  if (link.type === 'music') {
    return (
      <div
        style={inlineStyles}
        className={`group flex flex-col w-full overflow-hidden transition-all duration-300 hover:scale-[1.02] ${buttonStyleClass} ${borderClass}`}
      >
        <div 
          className="relative w-full h-40 overflow-hidden border-b"
          style={{ borderColor: theme.accent_color || `${theme.button_text}15` }}
        >
          {link.image_url ? (
            <img src={link.image_url} alt={link.title} className="h-full w-full object-cover" />
          ) : (
            <div 
              style={{ 
                background: `linear-gradient(135deg, ${theme.button_bg}80 0%, ${theme.accent_color || '#6366f1'}30 100%)`,
                color: theme.accent_color || theme.button_text
              }}
              className="w-full h-full flex items-center justify-center"
            >
              <Music className="h-10 w-10 animate-pulse" />
            </div>
          )}
          {/* Play/Pause Button Overlay */}
          <button
            type="button"
            onClick={togglePlay}
            style={{
              backgroundColor: theme.accent_color || '#6366f1',
              color: '#ffffff',
            }}
            className="absolute bottom-3 right-3 h-11 w-11 rounded-full flex items-center justify-center shadow-lg hover:scale-105 active:scale-95 transition-all cursor-pointer z-10"
          >
            {isPlaying ? (
              <Pause className="h-5 w-5 fill-current text-white" />
            ) : (
              <Play className="h-5 w-5 fill-current text-white ml-0.5" />
            )}
          </button>
        </div>

        {link.url && (
          <audio
            ref={audioRef}
            src={link.url}
            loop
            preload="auto"
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
          />
        )}

        <div className="p-4 text-left">
          <span className="font-bold text-sm block truncate leading-tight" style={{ color: theme.button_text }}>{link.title}</span>
          <span className="text-[10px] font-medium block mt-1" style={{ color: theme.button_text, opacity: 0.6 }}>
            {isPlaying ? 'Sedang diputar 🎵' : 'Ketuk tombol untuk memutar'}
          </span>
        </div>
      </div>
    );
  }

  // ----------------------------------------------------
  // CARD TYPE 1: WEB PROJECT CARD (Image on top, Title at bottom)
  // ----------------------------------------------------
  if (link.type === 'url') {
    return (
      <a
        href={link.url || '#'}
        target="_blank"
        rel="noopener noreferrer"
        onClick={handleClick}
        style={inlineStyles}
        className={`group flex flex-col w-full overflow-hidden transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] ${buttonStyleClass} ${borderClass}`}
      >
        <div 
          className="relative w-full h-40 overflow-hidden border-b"
          style={{ borderColor: theme.accent_color || `${theme.button_text}15` }}
        >
          {link.image_url ? (
            <img src={link.image_url} alt={link.title} className="h-full w-full object-cover" />
          ) : (
            <div 
              style={{ 
                background: `linear-gradient(135deg, ${theme.button_bg}50 0%, ${theme.text_color}10 100%)`,
                color: theme.accent_color || theme.button_text
              }}
              className="w-full h-full flex items-center justify-center"
            >
              <Globe className="h-10 w-10" />
            </div>
          )}
          <div 
            className="absolute bottom-3 right-3 h-8 w-8 rounded-full backdrop-blur-sm flex items-center justify-center shadow-sm opacity-0 group-hover:opacity-100 transition-opacity"
            style={{ backgroundColor: `${theme.button_text}20`, color: theme.button_text }}
          >
            <ExternalLink className="h-4 w-4" />
          </div>
        </div>

        <div className="p-4 text-left">
          <span className="font-bold text-sm block truncate leading-tight" style={{ color: theme.button_text }}>{link.title}</span>
          <span 
            className="text-[10px] font-mono block mt-1 truncate" 
            style={{ 
              color: theme.accent_color || theme.button_text,
              opacity: theme.accent_color ? 0.9 : 0.55
            }}
          >
            {link.url || 'Tidak ada URL'}
          </span>
        </div>
      </a>
    );
  }

  // ----------------------------------------------------
  // CARD TYPE 2 & 3: HORIZONTAL BARS (Social, WhatsApp, Sub-Link)
  // ----------------------------------------------------
  let destination = link.url || '#';
  if (link.type === 'page' && link.child_page_id) {
    destination = `/${username}/${link.url || 'subpage'}`;
  } else if (link.type === 'whatsapp') {
    const cleanPhone = link.url ? link.url.replace(/[^0-9]/g, '') : '';
    destination = `https://wa.me/${cleanPhone}`;
  }

  const isExternal = link.type !== 'page';

  return (
    <a
      href={destination}
      target={isExternal ? '_blank' : '_self'}
      rel={isExternal ? 'noopener noreferrer' : ''}
      onClick={handleClick}
      style={inlineStyles}
      className={`group flex items-center justify-between w-full p-4 transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] ${buttonStyleClass} ${borderClass}`}
    >
      <div className="flex items-center gap-3 w-full min-w-0">
        {/* Left Side Icon — social always uses brand icon; others show image if available */}
        <div
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg overflow-hidden"
          style={{ backgroundColor: `${theme.button_text}15`, color: theme.button_text, border: `1px solid ${theme.button_text}25` }}
        >
          {link.type === 'social' ? (
            getSocialIcon(link.url)
          ) : link.image_url ? (
            <img src={link.image_url} alt={link.title} className="h-full w-full object-cover" />
          ) : (
            <>
              {link.type === 'whatsapp' && (
                <svg viewBox="0 0 24 24" className="h-5 w-5">
                  <circle cx="12" cy="12" r="10" fill="#25D366" />
                  <path d="M17.5 14.4c-.3-.1-1.6-.8-1.9-.9-.3-.1-.4-.1-.6.1-.2.2-.6.9-.8 1-.1.2-.3.2-.6.1-.3-.1-1.3-.5-2.5-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.4-.5c.1-.1.2-.3.3-.4.1-.1.1-.3 0-.4-.1-.1-.6-1.4-.8-1.9-.2-.5-.4-.4-.6-.4H8c-.2 0-.5.1-.7.3-.3.3-1 1-1 2.4s1 2.8 1.2 3c.2.2 2 3 4.9 4.2.7.3 1.2.5 1.6.6.7.2 1.3.2 1.8.1.5-.1 1.6-.7 1.8-1.3.2-.6.2-1.1.1-1.3-.1-.1-.2-.2-.5-.3z" fill="white" />
                </svg>
              )}
              {link.type === 'page' && <FolderTree className="h-5 w-5" style={{ color: theme.button_text }} />}
            </>
          )}
        </div>

        <div className="flex flex-col text-left min-w-0">
          <span className="font-semibold text-sm sm:text-base truncate pr-2" style={{ color: theme.button_text }}>
            {link.title}
          </span>
        </div>
      </div>

      <div className="shrink-0 pl-2 group-hover:translate-x-1 transition-all" style={{ color: theme.button_text, opacity: 0.5 }}>
        {link.type === 'page' ? (
          <ArrowRight className="h-4 w-4" />
        ) : (
          <ExternalLink className="h-4 w-4" />
        )}
      </div>
    </a>
  );
}
