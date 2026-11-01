import { auth } from '@/auth';
import { getProfileByUsername } from '@/lib/profile';
import { notFound } from 'next/navigation';
import ProfileView from '@/components/profile/ProfileView';

export default async function ProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const profile = await getProfileByUsername(username.toLowerCase());

  if (!profile) {
    notFound();
  }

  const session = await auth();
  const isOwnProfile = session?.user?.username === profile.username;

  return <ProfileView profile={profile} isOwnProfile={isOwnProfile} session={session} />;
}
