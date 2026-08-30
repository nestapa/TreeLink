import { createClient } from '@/lib/supabase/server';
import PublicView from '@/components/PublicView';
import { notFound, redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ username: string; subpage: string }>;
}

export default async function PublicSubpage({ params }: Props) {
  const { username, subpage } = await params;
  const supabase = await createClient();

  // Fetch target user profile
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('username', username)
    .maybeSingle();

  if (!profile) {
    notFound();
  }

  // Fetch the specific nested subpage
  const { data: page } = await supabase
    .from('pages')
    .select('*')
    .eq('user_id', profile.id)
    .eq('slug', subpage)
    .maybeSingle();

  if (!page) {
    // Soft fallback: if subpage slug is invalid, redirect back to root profile
    redirect(`/${username}`);
  }

  // Fetch root page to inherit its theme
  const { data: rootPage } = await supabase
    .from('pages')
    .select('theme')
    .eq('user_id', profile.id)
    .eq('slug', 'root')
    .maybeSingle();

  // Fetch all active links for the subpage
  const { data: links } = await supabase
    .from('links')
    .select('*')
    .eq('page_id', page.id)
    .order('position', { ascending: true });

  // Override subpage theme with root page theme only if inherit_theme is not explicitly false
  const inheritTheme = page.theme && typeof page.theme === 'object' && 'inherit_theme' in page.theme
    ? (page.theme as any).inherit_theme !== false
    : true;

  const pageWithRootTheme = (rootPage && inheritTheme)
    ? { ...page, theme: rootPage.theme }
    : page;

  return (
    <PublicView
      profile={profile}
      page={pageWithRootTheme}
      links={links || []}
      username={username}
      isSubpage={true}
      parentSlug="root"
    />
  );
}
