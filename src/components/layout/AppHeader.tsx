'use client';

import Image from 'next/image';
import Link from 'next/link';
import { signOut } from 'next-auth/react';
import type { Session } from 'next-auth';
import CountdownTimer from '@/components/ui/CountdownTimer';

const animationStyles = `
  @keyframes swooshLeft {
    from {
      opacity: 0;
      transform: translateX(-100px);
    }
    to {
      opacity: 1;
      transform: translateX(0);
    }
  }

  @keyframes swooshRight {
    from {
      opacity: 0;
      transform: translateX(100px);
    }
    to {
      opacity: 1;
      transform: translateX(0);
    }
  }

  @keyframes swooshTop {
    from {
      opacity: 0;
      transform: translateY(-100px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  @keyframes swooshBottom {
    from {
      opacity: 0;
      transform: translateY(100px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  .animate-swoosh-left {
    animation: swooshLeft 0.4s ease-out forwards;
  }

  .animate-swoosh-right {
    animation: swooshRight 0.4s ease-out forwards;
  }

  .animate-swoosh-top {
    animation: swooshTop 0.4s ease-out forwards;
  }

  .animate-swoosh-bottom {
    animation: swooshBottom 0.4s ease-out forwards;
  }

  @media (min-width: 768px) {
    .animate-swoosh-left {
      animation-duration: 0.6s;
    }
    .animate-swoosh-right {
      animation-duration: 0.6s;
    }
    .animate-swoosh-top {
      animation-duration: 0.6s;
    }
    .animate-swoosh-bottom {
      animation-duration: 0.6s;
    }
  }

  .delay-100 {
    animation-delay: 0.1s;
  }

  .delay-200 {
    animation-delay: 0.2s;
  }

  .delay-300 {
    animation-delay: 0.3s;
  }

  .delay-400 {
    animation-delay: 0.4s;
  }
`;

// Top nav bar shared by the home page and profile pages: logo, countdown, account card.
export default function AppHeader({ session }: { session: Session | null }) {
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: animationStyles }} />
      <div className="grid grid-cols-3 md:grid-cols-4 gap-4 md:gap-5 w-full">
        {/* Card 1: Logo */}
        <div className="col-span-1 md:col-span-1 h-20 md:h-24 bg-[#E4E4E6] border rounded-2xl p-4 md:p-6 animate-swoosh-left flex items-center justify-center">
          <Link href="/" className="flex items-center justify-center gap-2 md:gap-3">
            <Image
              src="/logo.png"
              alt="logo"
              width={38}
              height={42}
              className="w-auto h-auto"
            />
            <h1 className="text-lg md:text-[26px] font-bold text-black">
              MovieDay
            </h1>
          </Link>
        </div>

        {/* Card 2: Countdown Timer */}
        <div className="col-span-2 md:col-span-2 h-20 md:h-24 bg-[#E4E4E6] border rounded-2xl p-4 md:p-6 animate-swoosh-left flex items-center justify-center">
          <CountdownTimer />
        </div>

        {/* Card 3: Auth Action Card */}
        <div className="col-span-3 md:col-span-1 h-20 md:h-24 bg-[#E4E4E6] border border-slate-200/80 rounded-2xl p-3 md:p-5 animate-swoosh-right flex items-center justify-center overflow-hidden">
          {session?.user ? (
            <div className="flex items-center justify-between w-full px-2 gap-2">
              <Link
                href={`/u/${session.user.username}`}
                className="flex items-center gap-2 min-w-0 group"
                title="View my profile"
              >
                <div className="w-8 h-8 md:w-9 md:h-9 rounded-full overflow-hidden relative shrink-0 bg-emerald-800 flex items-center justify-center text-white text-xs font-bold">
                  {session.user.image ? (
                    <Image src={session.user.image} alt="" fill className="object-cover" />
                  ) : (
                    (session.user.username ?? session.user.email ?? '?').charAt(0).toUpperCase()
                  )}
                </div>
                <span className="text-sm md:text-base font-bold text-slate-900 truncate group-hover:text-[#009951] transition">
                  {session.user.username ?? session.user.email ?? 'Account'}
                </span>
              </Link>

              <button
                onClick={() => signOut()}
                className="px-3.5 py-1.5 text-xs md:text-sm font-semibold text-slate-600 hover:text-red-600 bg-white/60 hover:bg-white/90 border border-slate-300/60 rounded-xl transition-all duration-150 shrink-0 shadow-sm"
                title="Sign out"
              >
                Exit
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2.5 w-full h-full">
              <Link
                href="/auth/signin"
                className="flex-1 flex items-center justify-center rounded-xl bg-white/50 backdrop-blur-md border border-slate-300/60 text-slate-950 px-3 py-2.5 h-full transition hover:bg-white/90 active:scale-[0.98] shadow-sm text-xs md:text-sm font-semibold whitespace-nowrap"
              >
                Sign In
              </Link>

              <Link
                href="/auth/signup"
                className="flex-1 flex items-center justify-center rounded-xl bg-[#009951]/80 backdrop-blur-sm border border-emerald-400/40 text-white px-3 py-2.5 h-full transition-all duration-200 hover:bg-[#009951] active:scale-[0.98] shadow-sm text-xs md:text-sm font-semibold whitespace-nowrap"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
