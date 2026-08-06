import { auth } from '@/auth';
import HomePage from './HomePage';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function Home() {
  const session = await auth();

  if (session?.user && !session.user.username) {
    redirect('/auth/setup-username');
  }

  return (
    <HomePage session={session} />
  );
}