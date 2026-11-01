'use client';

import { useEffect, useState } from 'react';
import { submitMovieReview } from '@/actions/save-review';
import { useRouter } from 'next/navigation';
import { useToast } from '@/components/providers/ToastProvider';
import Image from 'next/image';

const fadeStyles = `
  @keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
  }

  @keyframes slideUp {
    from { opacity: 0; transform: translateY(12px); }
    to { opacity: 1; transform: translateY(0); }
  }

  .animate-fade-in {
    animation: fadeIn 0.15s ease-out forwards;
    will-change: opacity;
  }

  .animate-slide-up {
    animation: slideUp 0.2s ease-out forwards;
    will-change: transform, opacity;
  }
`;

interface ReviewModalProps {
  movie: {
    tmdbMovieId: number;
    movieTitle: string;
  };
  isOpen: boolean;
  onClose: () => void;
  onSubmitted?: () => void;
}

export function ReviewModal({ movie, isOpen, onClose, onSubmitted }: ReviewModalProps) {
  const [rating, setRating] = useState<number>(0);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [reviewNotes, setReviewNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [ratingError, setRatingError] = useState(false);
  const [isLoadingReview, setIsLoadingReview] = useState(false);
  const [hasExistingReview, setHasExistingReview] = useState(false);
  const router = useRouter();
  const { showToast } = useToast();

  useEffect(() => {
    if (!isOpen) return;

    let isActive = true;

    async function loadExistingReview() {
      setIsLoadingReview(true);
      setRatingError(false);
      
      // Reset state immediately so old movie data isn't shown while loading
      setRating(0);
      setReviewNotes('');
      setHasExistingReview(false);

      try {
        const res = await fetch(`/api/reviews/${movie.tmdbMovieId}`);
        if (!res.ok) throw new Error('Failed to fetch');

        const data = await res.json();

        if (!isActive) return;

        if (data.review) {
          setRating(data.review.rating ?? 0);
          setReviewNotes(data.review.reviewNotes ?? '');
          setHasExistingReview(true);
        }
      } catch (error) {
        if (!isActive) return;
        setRating(0);
        setReviewNotes('');
        setHasExistingReview(false);
      } finally {
        if (isActive) {
          setIsLoadingReview(false);
        }
      }
    }

    loadExistingReview();

    return () => {
      isActive = false;
    };
  }, [isOpen, movie.tmdbMovieId]);

  if (!isOpen) return null;

  const handleSubmit = async () => {
    if (rating === 0) {
      setRatingError(true);
      return;
    }

    setRatingError(false);
    setIsSubmitting(true);

    const res = await submitMovieReview({
      tmdbMovieId: movie.tmdbMovieId,
      movieTitle: movie.movieTitle,
      rating: rating,
      reviewNotes: reviewNotes || undefined,
    });

    setIsSubmitting(false);

    if (res.success) {
      showToast(hasExistingReview ? 'Review updated!' : 'Review saved!');
      onSubmitted?.();
      onClose();
      router.refresh();
    } else {
      showToast(res.error || 'Failed to save review', 'error');
    }
  };

  return (
    <>
      <style>{fadeStyles}</style>

      {/* Backdrop: Invisible on mobile (since modal takes over 100% screen), black/40 on desktop */}
      <div 
        className="animate-fade-in fixed inset-0 bg-white md:bg-black/40 z-40" 
        onClick={onClose} 
      />

      {/* Outer Wrapper: Inset full-screen on mobile, centered modal container on desktop */}
      <div className="fixed inset-0 flex items-center justify-center z-50 pointer-events-none p-0 md:px-4">
        
        {/* Main Card Container:
            - Mobile: Fullscreen (100vw, 100vh), zero rounded corners, full white cover
            - Desktop (md:): Locked 723px x 536px card with rounded-2xl & slide-up animation
        */}
        <div
          className="animate-slide-up pointer-events-auto bg-white w-full h-full md:w-[723px] md:h-[536px] md:rounded-2xl p-6 md:p-8 md:shadow-2xl flex flex-col items-center justify-between relative overflow-y-auto md:overflow-visible"
        >
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-5 right-5 md:top-6 md:right-6 text-zinc-400 hover:text-zinc-700 text-2xl transition focus:outline-none"
          >
            ✕
          </button>

          {/* Title */}
          <h2
            style={{ fontWeight: 400 }}
            className="text-2xl md:text-[31px] text-zinc-900 font-sans mt-2 md:mt-1 text-center"
          >
            Review
          </h2>

          {/* Stars Container */}
          <div className="flex flex-col items-center w-full my-4 md:my-0">
            {isLoadingReview ? (
              <div className="h-[50px] md:h-[73px] flex items-center justify-center">
                <p className="text-xs md:text-sm text-zinc-500 animate-pulse">Loading your review...</p>
              </div>
            ) : (
              /* Swipable/scrollable star container for smaller phone displays */
              <div className="w-full overflow-x-auto no-scrollbar py-2">
                <div style={{ gap: '8px' }} className="flex items-center justify-start sm:justify-center min-w-max px-2 mx-auto">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((star) => {
                    const isSelected = star <= (hoverRating || rating);
                    return (
                      <div key={star} className="flex flex-col items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setRating(star);
                            setRatingError(false);
                          }}
                          onMouseEnter={() => setHoverRating(star)}
                          onMouseLeave={() => setHoverRating(0)}
                          className="w-10 h-10 md:w-[56px] md:h-[53px] flex items-center justify-center focus:outline-none hover:scale-110 p-0 relative"
                        >
                          <Image
                            src="/star.png"
                            alt={`Star ${star}`}
                            width={56}
                            height={53}
                            style={{
                              filter: isSelected ? 'none' : 'grayscale(100%) opacity(35%)',
                            }}
                            className="object-contain w-full h-full"
                          />
                        </button>

                        <span
                          style={{ color: isSelected ? '#009951' : '#79747E' }}
                          className="text-[11px] font-medium select-none"
                        >
                          {star}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Comment Input Container:
              - Mobile: Fluid width with 180px height
              - Desktop (md:): Fixed W:621px H:240px
          */}
          <div
            className="relative flex flex-col w-full md:w-[621px] h-44 md:h-[240px] mt-2 md:mt-4"
          >
            <textarea
              value={reviewNotes}
              onChange={(e) => setReviewNotes(e.target.value)}
              placeholder="Comments (Optional)"
              maxLength={100}
              disabled={isLoadingReview}
              style={{ borderColor: '#009951' }}
              className="w-full h-full bg-white border-2 rounded-xl p-4 md:p-5 text-sm md:text-base text-zinc-900 placeholder-zinc-400 focus:outline-none focus:ring-1 focus:ring-[#009951] resize-none disabled:bg-zinc-50"
            />
            <span className="absolute bottom-3 right-4 text-xs text-zinc-400">
              {reviewNotes.length}/100
            </span>
          </div>

          {/* Submit Section:
              - Mobile: Full width touch button
              - Desktop (md:): Fixed W:208px H:42px
          */}
          <div className="flex flex-col items-center gap-1.5 w-full mt-6 md:mt-2 mb-4 md:mb-2">
            {ratingError && (
              <p className="text-red-500 text-xs font-medium">
                Please select a rating before submitting.
              </p>
            )}

            <button
              onClick={handleSubmit}
              disabled={isSubmitting || isLoadingReview}
              style={{
                backgroundColor: '#009951',
              }}
              className="w-full md:w-[208px] h-12 md:h-[42px] hover:opacity-90 disabled:opacity-50 text-white font-medium text-base rounded-xl md:rounded-lg transition-all shadow-sm flex items-center justify-center active:scale-95"
            >
              {isSubmitting
                ? 'Saving...'
                : hasExistingReview
                ? 'Update Review'
                : 'Submit'}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}