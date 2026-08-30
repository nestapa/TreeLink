import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import DashboardNav from '@/components/DashboardNav';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  // Retrieve user profile metadata
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  if (!profile) {
    // If profiles trigger fails or latency occurs, redirect to login
    redirect('/login');
  }

  return (
    <div className="flex flex-col min-h-screen bg-zinc-50 text-zinc-900">
      <DashboardNav username={profile.username} />
      <div className="flex-1 flex flex-col">
        {children}
      </div>
    </div>
  );
}
