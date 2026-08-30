'use client';

import { Profile, Page, LinkItem } from '@/lib/types';
import PublicView from './PublicView';

interface PhonePreviewProps {
  profile: Profile;
  page: Page;
  links: LinkItem[];
  username: string;
}

export default function PhonePreview({ profile, page, links, username }: PhonePreviewProps) {
  return (
    <div className="hidden lg:flex flex-col items-center justify-center w-full max-w-[360px] mx-auto shrink-0 select-none">
      <div className="text-center mb-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
          Pratinjau Seluler Langsung
        </span>
      </div>

      {/* Phone frame — matches landing page mockup style */}
      <div className="relative mx-auto bg-zinc-900 border-[14px] border-zinc-900 rounded-[3rem] h-[640px] w-[310px] shadow-[0_20px_40px_-15px_rgba(0,0,0,0.2)] overflow-hidden">
        {/* Dynamic Island */}
        <div className="absolute top-2 left-1/2 -translate-x-1/2 h-5 w-28 bg-zinc-800 rounded-full z-50">
          <div className="h-1.5 w-1.5 rounded-full bg-zinc-600 absolute right-4 top-1/2 -translate-y-1/2" />
        </div>

        {/* Embedded Public View */}
        <div className="h-full w-full overflow-y-auto no-scrollbar rounded-[2rem]">
          <PublicView
            profile={profile}
            page={page}
            links={links}
            username={username}
            isSubpage={page.slug !== 'root'}
            parentSlug={page.slug !== 'root' ? 'root' : null}
            isPreview={true}
          />
        </div>

        {/* Home Indicator */}
        <div className="absolute bottom-1.5 left-1/2 -translate-x-1/2 h-1 w-28 bg-zinc-700 rounded-full z-50" />
      </div>
    </div>
  );
}
