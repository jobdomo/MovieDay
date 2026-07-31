'use client';

import Image from 'next/image';
import { useState, useEffect } from 'react';
import CountdownTimer from '@/components/ui/CountdownTimer';
import { WhereToWatchModal } from '@/components/ui/WhereToWatchModal';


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

function TopCardsSection() {
  return (
    <div className="grid grid-cols-3 md:grid-cols-4 gap-3 md:gap-4 w-full">
      {/* Card 1: Logo - 1 column */}
      <div className="col-span-1 md:col-span-1 h-16 md:h-20 bg-[#E4E4E6] border rounded-2xl p-3 md:p-6 animate-swoosh-left">
        <div className="flex items-center justify-center gap-1.5 md:gap-2">
          <Image
            src="/logo.png"
            alt="logo"
            width={32}
            height={36}
            className="w-auto h-auto"
          />
          <h1 className="text-base md:text-[24px] font-semibold --font-inter text-black">MovieDay</h1>
        </div>
      </div>

      {/* Card 2: Countdown Timer - 2 columns */}
      <div className="col-span-2 md:col-span-2 h-16 md:h-20 bg-[#E4E4E6] border rounded-2xl p-3 md:p-6 animate-swoosh-left">
        <CountdownTimer />
      </div>

      {/* Card 3: Profile - 1 column */}
      <div className="col-span-3 md:col-span-1 h-16 md:h-20 bg-[#E4E4E6] border rounded-2xl p-3 md:p-6 animate-swoosh-right">
        <div className="flex items-center justify-center gap-2">
          <div className="w-8 h-8 md:w-10 md:h-10 rounded-full overflow-hidden border border-slate-200">
            <Image
              src="/touiji.png"
              alt="profile"
              width={41}
              height={41}
            />
          </div>
          <h1 className="text-base md:text-[24px] font-medium --font-inter text-black">touiji</h1>
        </div>
      </div>
    </div>
  );
}

function HeroSection() {
  const [movieData, setMovieData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    async function fetchTodayMovie() {
      try {
        const res = await fetch('/api/today-movie');
        const data = await res.json();
        setMovieData(data);
      } catch (error) {
        console.error('Failed to fetch today movie:', error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchTodayMovie();
  }, []);

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 w-full mt-4 md:mt-6 min-h-[60vh] md:min-h-[calc(100vh-200px)] md:h-auto">
        <div className="md:col-span-3 h-full animate-swoosh-left bg-slate-800 rounded-2xl p-6" />
        <div className="md:col-span-1 animate-swoosh-right bg-slate-800 rounded-2xl p-6" />
      </div>
    );
  }

  const backdropUrl = movieData?.backdropPath || '/testsss.jpg';
  const title = movieData?.title || 'Movie';

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 w-full mt-4 md:mt-6 min-h-[60vh] md:min-h-[calc(100vh-200px)] md:h-auto">
      {/* Hero Section: 3/4 width */}
      <div className="md:col-span-3 h-full animate-swoosh-left">
        <div className="relative h-full w-full rounded-2xl overflow-hidden p-6 flex flex-col justify-between">
          {/* Background Image with Dark Overlay */}
          <Image
            src={backdropUrl}
            alt={title}
            fill
            className="object-cover -z-10"
            priority
          />

          {/* Gradient Overlay for Text Readability */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/30 -z-10" />

          {/* Top Badge: "Today's Movie" */}
          <div className="flex justify-start">
            <span className="w-[146px] h-[32px] rounded-[10px] bg-[#D9D9D9]/20 backdrop-blur-md flex items-center justify-center gap-2 border border-white/10">
              <Image
                src="/logo.png"
                alt="logo"
                width={16}
                height={16}
              />
              Today's Movie
            </span>
          </div>

          {/* Bottom Content: Title & Action Buttons */}
          <div className="space-y-4">
            <h1 className="text-xl sm:text-2xl md:text-4xl font-bold text-white tracking-tight">
              {title}
            </h1>

            {/* Buttons Container */}
            <div className="flex items-center gap-3">
              {/* Add to Watched Button */}
              <button className="flex items-center gap-1.5 bg-white/15 backdrop-blur-md border border-white/20 text-white text-sm font-semibold px-4 py-3 md:py-2.5 rounded-xl hover:bg-white/25 transition-all duration-200 min-h-[44px]">
                <span>+</span> Add to Watched
              </button>

              {/* Where to Watch Button */}
              <button 
                onClick={() => setIsModalOpen(true)}
                className="bg-[#009951]/70 backdrop-blur-md border border-emerald-400/30 text-white text-sm font-semibold px-4 py-3 md:py-2.5 rounded-xl hover:bg-[#009951]/80 transition-all duration-200 min-h-[44px]">
                Where to Watch
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Side Stats Cards: 1/3 width */}
      <div className="md:col-span-1 animate-swoosh-right">
        <SideStatsCards />
      </div>

      {/* Where to Watch Modal */}
      <WhereToWatchModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        movieTitle={title}
        providers={movieData?.providers}
      />
    </div>
  );
}


function SideStatsCards() {
  return (
    /* h-full keeps the outer gray card matching the hero section height */
    <div className="bg-[#E4E4E6] border rounded-2xl p-3 md:p-5 h-full flex flex-col justify-start gap-3 md:gap-4 w-full">
      
      {/* 1. TOP CARD: Movies Watched (Green Card) */}
      <div className="bg-gradient-to-b from-[#004826] to-[#009951] text-white rounded-xl md:rounded-2xl p-5 md:p-6 flex flex-col justify-between shadow-sm relative overflow-hidden">
        
        {/* Card Header: Label & Arrow Button */}
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-base md:text-lg font-medium leading-snug max-w-[160px]">
            Movies watched this month
          </h3>
          <button className="bg-white/20 hover:bg-white/30 text-white p-2 rounded-full transition flex items-center justify-center shrink-0">
            <svg 
              className="w-4 h-4 md:w-5 md:h-5 text-black stroke-[3]" 
              fill="none" 
              viewBox="0 0 24 24" 
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 15.75l7.5-7.5 7.5 7.5" />
            </svg>
          </button>
        </div>

        {/* Card Body: Big Stat & Helper Text */}
        <div className="mt-3 md:mt-4">
          <span className="text-3xl md:text-5xl font-semibold tracking-tight">11</span>
          <p className="text-xs md:text-sm text-emerald-100 font-normal mt-1 leading-tight">
            that's 3 movies more than last month!
          </p>
        </div>
      </div>

      {/* 2. BOTTOM CARD: Hot Streak (White Card) */}
      <div className="bg-white text-slate-900 rounded-xl md:rounded-2xl p-5 md:p-6 flex flex-col justify-between border border-slate-100">
        
        {/* Card Header: Label & Flame Icon Badge */}
        <div className="flex items-center justify-between">
          <h3 className="text-base md:text-lg font-medium text-slate-900">
            Hot Streak
          </h3>
          
          <div className="w-8 h-8 md:w-9 md:h-9 rounded-full border border-[#009951] flex items-center justify-center text-[#009951] shrink-0">
            <svg className="w-4 h-4 md:w-5 md:h-5 fill-current" viewBox="0 0 24 24">
              <path d="M12.25 2c.41 0 .75.34.75.75 0 2.22 1.34 3.73 2.76 4.88 1.43 1.15 2.99 2.5 2.99 4.87 0 3.59-2.91 6.5-6.5 6.5s-6.5-2.91-6.5-6.5c0-3.68 2.37-6.23 4.29-8.08.79-.76 1.46-1.4 1.83-2.09.2-.38.38-.85.38-1.33 0-.41.34-.75.75-.75z" />
            </svg>
          </div>
        </div>

        {/* Card Body: Big Stat & Encouragement */}
        <div className="mt-3 md:mt-4">
          <div className="flex items-baseline gap-1.5">
            <span className="text-3xl md:text-5xl font-semibold text-[#009951] tracking-tight">10</span>
            <span className="text-xs md:text-sm font-medium text-[#009951]">days</span>
          </div>
          <p className="text-xs md:text-sm text-slate-500 font-normal mt-1">
            Keep it up!
          </p>
        </div>

      </div>

    </div>
  );
}

export default function Home() {
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: animationStyles }} />
      <main className="p-4 md:p-6 2xl:p-8 max-w-[1920px] mx-auto w-full min-h-screen">
        <TopCardsSection />
        <HeroSection />
      </main>
    </>
  );
}
