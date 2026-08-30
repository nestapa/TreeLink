import { createClient } from '@/lib/supabase/server';
import PublicView from '@/components/PublicView';
import { notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ username: string }>;
}

export default async function PublicProfilePage({ params }: Props) {
  const { username } = await params;
  const supabase = await createClient();

  // Fetch the target user profile
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('username', username)
    .maybeSingle();

  if (!profile) {
    notFound();
  }

  // Fetch their main root page
  const { data: page } = await supabase
    .from('pages')
    .select('*')
    .eq('user_id', profile.id)
    .eq('slug', 'root')
    .maybeSingle();

  if (!page) {
    notFound();
  }

  // Fetch all active links for the main page
  const { data: links } = await supabase
    .from('links')
    .select('*')
    .eq('page_id', page.id)
    .order('position', { ascending: true });

  return (
    <PublicView
      profile={profile}
      page={page}
      links={links || []}
      username={username}
      isSubpage={false}
    />
  );
}
