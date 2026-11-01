'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { WhereToWatchModal } from '@/components/ui/WhereToWatchModal';
import { ReviewModal } from '@/components/movies/ReviewModal';
import { toggleCommentLike } from '@/actions/comments';
import AppHeader from '@/components/layout/AppHeader';
import { useToast } from '@/components/providers/ToastProvider';
import type { Session } from 'next-auth';

interface Comment {
  id: string;
  username: string;
  likes: number;
  rating: number | null;
  text: string;
  userHasLiked: boolean;
}

interface ActivityItem {
  id: string;
  username: string;
  movieTitle: string;
  posterPath: string | null;
  rating: number | null;
  watchedAt: string;
}

function timeAgo(dateString: string): string {
  const diffMs = Date.now() - new Date(dateString).getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return 'just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return `${Math.floor(diffHr / 24)}d ago`;
}

function MainWorkspaceSection({ session }: { session: Session | null }) {
  const { showToast } = useToast();
  const [movieData, setMovieData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);

  const [comments, setComments] = useState<Comment[]>([]);
  // Bumped to re-run the fetch effect below (e.g. after submitting a review)
  const [refreshToken, setRefreshToken] = useState(0);

  const handleLikeToggle = async (commentId: string) => {
    if (!session?.user) {
      showToast('Sign in to like comments.', 'error');
      return;
    }

    const previousComments = comments;

    // Optimistic update, reconciled (or rolled back) once the server responds
    setComments((prev) =>
      prev.map((c) =>
        c.id === commentId
          ? { ...c, likes: c.userHasLiked ? c.likes - 1 : c.likes + 1, userHasLiked: !c.userHasLiked }
          : c
      )
    );

    const res = await toggleCommentLike(commentId);

    if (!res.success) {
      setComments(previousComments);
      showToast(res.error || 'Failed to update like', 'error');
      return;
    }

    setComments((prev) =>
      prev.map((c) => (c.id === commentId ? { ...c, likes: res.likes, userHasLiked: res.liked } : c))
    );
  };

  useEffect(() => {
    async function fetchTodayMovie() {
      try {
        const res = await fetch('/api/today-movie');
        const data = await res.json();
        setMovieData(data);
        setComments(data.comments ?? []);
      } catch (error) {
        console.error('Failed to fetch today movie:', error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchTodayMovie();
  }, [refreshToken]);

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-4 gap-5 w-full mt-5 md:mt-6">
        <div className="md:col-span-3 space-y-5 md:space-y-6">
          <div className="h-[380px] sm:h-[450px] md:h-[540px] w-full rounded-2xl bg-slate-200 animate-pulse" />
          <div className="h-[220px] w-full rounded-2xl bg-slate-200 animate-pulse" />
        </div>
        <div className="md:col-span-1 min-h-[600px] w-full rounded-2xl bg-slate-200 animate-pulse" />
      </div>
    );
  }

  const backdropUrl = movieData?.backdropPath || '/testsss.jpg';
  const title = movieData?.title || 'Spider-Man: Across the Spider-Verse';
  const isWatched = Boolean(movieData?.watched);
  const userRating = movieData?.userRating ?? 0;

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-5 md:gap-6 w-full mt-5 md:mt-6">
      
      {/* LEFT COLUMN: Main Feed (3/4 width) */}
      <div className="md:col-span-3 space-y-5 md:space-y-6 animate-swoosh-left">
        
        {/* 1. Hero Banner */}
        <div className="relative h-[380px] sm:h-[450px] md:h-[540px] w-full rounded-2xl overflow-hidden p-8 md:p-10 flex flex-col justify-between shadow-md">
          <Image
            src={backdropUrl}
            alt={title}
            fill
            className="object-cover -z-10"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/35 -z-10" />

          {/* Today's Movie Tag */}
          <div className="flex justify-start">
            <span className="h-[38px] px-4 rounded-[12px] bg-[#D9D9D9]/20 backdrop-blur-md flex items-center justify-center gap-2 border border-white/10 text-white text-sm font-medium">
              <Image
                src="/logo.png"
                alt="logo"
                width={18}
                height={18}
              />
              Today's Movie
            </span>
          </div>

          {/* Title & Actions */}
          <div className="space-y-5">
            <h1 className="text-2xl sm:text-3xl md:text-5xl font-extrabold text-white tracking-tight leading-tight">
              {title}
            </h1>

            <div className="flex items-center gap-4">
              <button
                onClick={() => setIsReviewModalOpen(true)}
                className="flex items-center gap-2 bg-white/15 backdrop-blur-md border border-white/20 text-white text-base font-semibold px-6 py-3.5 rounded-xl hover:bg-white/25 transition-all duration-200 min-h-[50px] shadow-sm"
              >
                <span className="text-lg">{isWatched ? '✓' : '+'}</span>
                {isWatched ? 'Watched' : 'Add to Watched'}
              </button>

              <button 
                onClick={() => setIsModalOpen(true)}
                className="bg-[#009951]/80 backdrop-blur-md border border-emerald-400/30 text-white text-base font-semibold px-6 py-3.5 rounded-xl hover:bg-[#009951] transition-all duration-200 min-h-[50px] shadow-sm"
              >
                Where to Watch
              </button>
            </div>
          </div>
        </div>

        {/* 2. BIG GREY CARD WRAPPER */}
        <div className="bg-[#E4E4E6] border rounded-2xl p-4 md:p-6 space-y-4 md:space-y-6 w-full">
          
          {/* Inner Ratings Row */}
          <div className="flex flex-col sm:flex-row items-center gap-4 md:gap-5">
            
            {/* Global Rating Card */}
            <div className="w-[269px] h-[158px] md:w-[350px] md:h-[205px] bg-gradient-to-b from-[#004826] to-[#009951] text-white rounded-2xl p-5 md:p-6 shadow-sm flex flex-col items-center justify-center shrink-0">
              <span className="text-[24px] md:text-[31.2px] font-semibold font-sans tracking-tight opacity-90 mb-1">
                Global Rating
              </span>

              <div className="flex items-center gap-3">
                <span className="text-[64px] md:text-[83.2px] font-medium font-sans leading-none tracking-tight">
                  {movieData?.globalRating || '8.9'}
                </span>

                <div className="w-[43px] h-[41px] md:w-[55.9px] md:h-[53.3px] relative flex items-center justify-center shrink-0">
                  <Image
                    src="/star.png"
                    alt="Rating Star"
                    width={56}
                    height={53}
                    style={{
                      filter:
                        'brightness(0) invert(0.9) opacity(0.6) blur(0.2px) drop-shadow(-1px -1px 2px rgba(255, 255, 255, 0.4))',
                    }}
                    className="object-contain w-full h-full"
                  />
                </div>
              </div>
            </div>

            {/* Your Rating Card */}
            <div 
              onClick={() => setIsReviewModalOpen(true)}
              className="flex-1 w-full h-[158px] md:h-[205px] bg-white rounded-2xl p-5 md:p-6 border border-slate-200/80 flex flex-col items-center justify-center cursor-pointer hover:border-emerald-500/40 transition"
            >
              <span className="text-[24px] md:text-[31.2px] font-semibold font-sans text-[#009951] tracking-tight mb-2">
                Your Rating
              </span>

              <div className="flex items-center gap-1 sm:gap-2">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((star) => {
                  const isSelected = Boolean(session?.user) && isWatched && star <= (userRating ?? 0);
                  return (
                    <div
                      key={star}
                      className="w-[30px] h-[28.6px] md:w-[55.9px] md:h-[53.3px] relative flex items-center justify-center shrink-0"
                    >
                      <Image
                        src="/star.png"
                        alt={`Star ${star}`}
                        width={56}
                        height={53}
                        style={{
                          filter: isSelected
                            ? 'none'
                            : 'grayscale(100%) opacity(35%)',
                        }}
                        className="object-contain w-full h-full"
                      />
                    </div>
                  );
                })}
              </div>

              {Boolean(session?.user) && isWatched ? (
                <div className="flex items-baseline gap-1 mt-2">
                  <span className="text-lg md:text-xl font-bold font-sans text-[#009951]">
                    {userRating}
                  </span>
                  <span className="text-xs md:text-sm font-semibold text-zinc-400">
                    / 10
                  </span>
                </div>
              ) : !session?.user ? (
                <span className="text-xs md:text-sm text-zinc-400 font-medium italic mt-2">
                  (Log in to rate the movie)
                </span>
              ) : (
                <span className="text-xs md:text-sm text-zinc-400 font-medium italic mt-2">
                  (Watch this movie to rate it)
                </span>
              )}
            </div>
          </div>

          {/* Top Comments Card */}
          <div className="bg-white rounded-2xl p-6 md:p-8 border border-slate-200/80">
            <h3 className="text-[20px] md:text-[26px] font-semibold font-sans text-[#009951] tracking-tight mb-6">
              Top Comments
            </h3>

            {comments.length === 0 ? (
              <p className="text-sm md:text-base text-slate-500 font-medium">
                No comments yet. Be the first to review today&apos;s movie!
              </p>
            ) : (
            <div className="divide-y divide-slate-200/80">
              {comments.map((c, index) => (
                <div key={c.id} className={index === 0 ? 'pb-6' : 'py-6'}>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-emerald-800 flex items-center justify-center text-white text-xs md:text-sm font-bold shrink-0">
                        {c.username.charAt(0).toUpperCase()}
                      </div>

                      <span className="text-[16px] md:text-[20.8px] font-medium font-sans text-[#009951]">
                        {c.username}
                      </span>

                      {/* Clickable Like Button: Turns Yellow when active */}
                      <button
                        type="button"
                        onClick={() => handleLikeToggle(c.id)}
                        className={`w-[40px] h-[26px] md:w-[52px] md:h-[33.8px] border-2 rounded-[10px] flex items-center justify-center gap-1.5 shrink-0 px-2 transition-all duration-150 focus:outline-none ${
                          c.userHasLiked
                            ? 'border-amber-500 bg-amber-500/10 scale-105'
                            : 'border-[#009951] hover:bg-[#009951]/5 active:scale-95'
                        }`}
                        title={c.userHasLiked ? 'Unlike comment' : 'Like comment'}
                      >
                        <div className="w-[14px] h-[14px] md:w-[18.2px] md:h-[18.2px] relative">
                          <Image
                            src="/like_small.png"
                            alt="Like"
                            fill
                            style={{
                              /* Converts the green icon to bright yellow when liked */
                              filter: c.userHasLiked
                                ? 'invert(78%) sepia(85%) saturate(900%) hue-rotate(355deg) brightness(102%) contrast(105%)'
                                : 'none',
                            }}
                            className="object-contain"
                          />
                        </div>

                        <span
                          className={`text-[16px] md:text-[20.8px] font-medium font-sans leading-none select-none ${
                            c.userHasLiked ? 'text-amber-500' : 'text-[#009951]'
                          }`}
                        >
                          {c.likes}
                        </span>
                      </button>
                    </div>

                    <span className="text-[16px] md:text-[20.8px] font-medium font-sans text-[#009951]">
                      Rating: {c.rating != null ? `${c.rating}/10` : 'N/A'}
                    </span>
                  </div>

                  <p className="text-[16px] md:text-[20.8px] font-light font-sans text-slate-700 pl-11 md:pl-13">
                    {c.text}
                  </p>
                </div>
              ))}
            </div>
            )}
          </div>

        </div>
      </div>

      {/* RIGHT COLUMN: Side Stats & Ko-Fi (1/4 width) */}
      <div className="md:col-span-1 animate-swoosh-right">
        <SideStatsCards
          currentStreak={movieData?.currentStreak ?? 0}
          moviesThisMonth={movieData?.moviesThisMonth ?? 0}
          moviesLastMonth={movieData?.moviesLastMonth ?? 0}
        />
      </div>

      {/* RECENT ACTIVITY: full-width feed of what everyone's been logging */}
      <div className="md:col-span-4 animate-swoosh-bottom">
        <RecentActivityFeed items={movieData?.recentActivity ?? []} />
      </div>

      {/* Modals */}
      <WhereToWatchModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        movieTitle={title}
        providers={movieData?.providers}
      />

      <ReviewModal
        isOpen={isReviewModalOpen}
        onClose={() => setIsReviewModalOpen(false)}
        onSubmitted={() => {
          setRefreshToken((n) => n + 1);
        }}
        movie={{
          tmdbMovieId: movieData?.id,
          movieTitle: title,
        }}
      />
    </div>
  );
}

function SideStatsCards({
  currentStreak,
  moviesThisMonth,
  moviesLastMonth,
}: {
  currentStreak: number;
  moviesThisMonth: number;
  moviesLastMonth: number;
}) {
  const diff = moviesThisMonth - moviesLastMonth;
  const monthSubtext =
    diff > 0
      ? `that's ${diff} more than last month!`
      : diff < 0
      ? `${Math.abs(diff)} fewer than last month`
      : moviesThisMonth === 0
      ? 'Log your first movie this month!'
      : 'Same as last month';
  return (
    <div className="bg-[#E4E4E6] border rounded-2xl p-4 md:p-6 h-full flex flex-col justify-between gap-6 w-full min-h-[600px]">
      <div className="space-y-4 md:space-y-5">
        
        {/* 1. Movies Watched Card */}
        <div className="bg-gradient-to-b from-[#004826] to-[#009951] text-white rounded-xl md:rounded-2xl p-6 md:p-7 flex flex-col justify-between shadow-sm relative overflow-hidden min-h-[220px]">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-lg md:text-xl font-medium leading-snug max-w-[180px]">
              Movies watched this month
            </h3>
            <button className="bg-white/20 hover:bg-white/30 text-white p-2.5 rounded-full transition flex items-center justify-center shrink-0">
              <svg 
                className="w-5 h-5 text-black stroke-[3]" 
                fill="none" 
                viewBox="0 0 24 24" 
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 15.75l7.5-7.5 7.5 7.5" />
              </svg>
            </button>
          </div>

          <div className="mt-4">
            <span className="text-4xl md:text-6xl font-bold tracking-tight">{moviesThisMonth}</span>
            <p className="text-xs md:text-sm text-emerald-100 font-normal mt-1 leading-tight">
              {monthSubtext}
            </p>
          </div>
        </div>

        {/* 2. Hot Streak Card */}
        <div className="bg-white text-slate-900 rounded-xl md:rounded-2xl p-6 md:p-7 flex flex-col justify-between border border-slate-100 min-h-[200px]">
          <div className="flex items-center justify-between">
            <h3 className="text-lg md:text-xl font-semibold text-slate-900">
              Hot Streak
            </h3>
            
            <div className="w-10 h-10 rounded-full border-2 border-[#009951] flex items-center justify-center text-[#009951] shrink-0">
              <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                <path d="M12.25 2c.41 0 .75.34.75.75 0 2.22 1.34 3.73 2.76 4.88 1.43 1.15 2.99 2.5 2.99 4.87 0 3.59-2.91 6.5-6.5 6.5s-6.5-2.91-6.5-6.5c0-3.68 2.37-6.23 4.29-8.08.79-.76 1.46-1.4 1.83-2.09.2-.38.38-.85.38-1.33 0-.41.34-.75.75-.75z" />
              </svg>
            </div>
          </div>

          <div className="mt-4">
            <div className="flex items-baseline gap-2">
              <span className="text-4xl md:text-6xl font-bold text-[#009951] tracking-tight">{currentStreak}</span>
              <span className="text-sm md:text-base font-semibold text-[#009951]">days</span>
            </div>
            <p className="text-xs md:text-sm text-slate-500 font-medium mt-1">
              {currentStreak > 0 ? 'Keep it up!' : 'Log a movie to start your streak!'}
            </p>
          </div>
        </div>
      </div>

      {/* 3. Bottom Ko-Fi Card: Developer Profile Picture on the left, Logo & Label on the right */}
      <a
        href="https://ko-fi.com/touiji" // Replace with your actual Ko-fi URL
        target="_blank"
        rel="noopener noreferrer"
        className="bg-white rounded-xl md:rounded-2xl p-5 border border-slate-200/80 flex items-center justify-between gap-4 min-h-[140px] hover:border-amber-400/60 hover:shadow-sm transition-all duration-200 group"
      >
        {/* Left Side: Developer Circular Profile Picture */}
        <div className="w-12 h-12 md:w-16 md:h-16 rounded-full overflow-hidden relative shrink-0 border border-slate-200/80 shadow-sm aspect-square">
          <Image
            src="/touiji.png" // Replace with your developer image path (e.g., /touji.png)
            alt="Developer Profile"
            fill
            className="object-cover"
          />
        </div>

        {/* Right Side: Centered Stack (Label + Ko-fi Logo) */}
        <div className="flex flex-col items-center justify-center flex-1 min-w-0">
          <span className="text-xs md:text-sm text-slate-500 font-medium mb-1.5 group-hover:text-slate-700 transition-colors text-center">
            Support me on
          </span>

          {/* Ko-fi PNG Logo: Centered horizontally */}
          <div className="w-[150px] h-[41px] md:w-[195px] md:h-[53px] relative flex items-center justify-center transition-transform duration-200 group-hover:scale-[1.02]">
            <Image
              src="/kofi.png"
              alt="Support me on Ko-fi"
              fill
              className="object-contain object-center"
            />
          </div>
        </div>
      </a>
    </div>
  );
}

function RecentActivityFeed({ items }: { items: ActivityItem[] }) {
  return (
    <div className="bg-[#E4E4E6] border rounded-2xl p-4 md:p-6 w-full">
      <h3 className="text-[20px] md:text-[26px] font-semibold font-sans text-[#009951] tracking-tight mb-4">
        Recent Activity
      </h3>

      {items.length === 0 ? (
        <p className="text-sm md:text-base text-slate-600 font-medium">
          No activity yet. Log a movie to kick things off!
        </p>
      ) : (
        <div className="flex gap-4 overflow-x-auto pb-2 -mx-1 px-1">
          {items.map((item) => (
            <Link
              key={item.id}
              href={`/u/${item.username}`}
              className="shrink-0 w-[140px] bg-white rounded-xl p-3 border border-slate-200/80 hover:border-emerald-500/40 transition"
            >
              <div className="aspect-[2/3] relative rounded-lg overflow-hidden bg-slate-700 mb-2">
                {item.posterPath ? (
                  <Image src={item.posterPath} alt={item.movieTitle} fill className="object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-white text-lg font-bold bg-emerald-800">
                    {item.movieTitle.charAt(0).toUpperCase()}
                  </div>
                )}
              </div>
              <p className="text-xs font-semibold text-slate-900 truncate">{item.movieTitle}</p>
              <div className="flex items-center justify-between mt-1">
                <span className="text-xs text-[#009951] font-medium truncate">@{item.username}</span>
                {item.rating != null && (
                  <span className="text-xs text-slate-500 font-medium shrink-0">{item.rating}/10</span>
                )}
              </div>
              <p className="text-[10px] text-slate-400 mt-0.5">{timeAgo(item.watchedAt)}</p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default function HomePage({ session }: { session: Session | null }) {
  return (
    <main className="p-5 md:p-8 2xl:p-10 max-w-[1920px] mx-auto w-full min-h-screen">
      <div className="sticky top-0 z-30 bg-white/80 backdrop-blur-md -mx-5 md:-mx-8 2xl:-mx-10 px-5 md:px-8 2xl:px-10 py-3 md:py-4">
        <AppHeader session={session} />
      </div>
      <MainWorkspaceSection session={session} />
    </main>
  );
}