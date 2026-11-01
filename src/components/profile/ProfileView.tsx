'use client';

import Image from 'next/image';
import { useState } from 'react';
import { Pencil } from 'lucide-react';
import type { Session } from 'next-auth';
import { setFavorite, clearFavorite } from '@/actions/favorites';
import AppHeader from '@/components/layout/AppHeader';
import { useToast } from '@/components/providers/ToastProvider';
import type { ProfileData, ProfileMovie } from '@/lib/profile';

interface ProfileViewProps {
  profile: ProfileData;
  isOwnProfile: boolean;
  session: Session | null;
}

function FavoriteSlot({
  movie,
  isOwnProfile,
  editMode,
  onPick,
  onRemove,
}: {
  movie: ProfileMovie | null;
  isOwnProfile: boolean;
  editMode: boolean;
  onPick: () => void;
  onRemove: () => void;
}) {
  if (!movie) {
    return (
      <div className="aspect-[2/3] rounded-xl border-2 border-dashed border-slate-300 flex items-center justify-center">
        {isOwnProfile ? (
          <button
            type="button"
            onClick={onPick}
            className="text-sm font-medium text-slate-500 hover:text-[#009951] transition"
          >
            + Add Favorite
          </button>
        ) : (
          <span className="text-xs text-slate-400">Empty</span>
        )}
      </div>
    );
  }

  return (
    <div className="relative aspect-[2/3] rounded-xl overflow-hidden group bg-slate-800">
      {movie.posterPath ? (
        <Image src={movie.posterPath} alt={movie.movieTitle} fill className="object-cover" />
      ) : (
        <div className="w-full h-full flex items-center justify-center text-white text-2xl font-bold bg-emerald-800">
          {movie.movieTitle.charAt(0).toUpperCase()}
        </div>
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
      <div className="absolute bottom-0 left-0 right-0 p-2">
        <p className="text-white text-xs font-semibold truncate">{movie.movieTitle}</p>
        {movie.rating != null && <p className="text-emerald-300 text-xs">{movie.rating}/10</p>}
      </div>
      {isOwnProfile && (
        <div
          className={`absolute top-2 right-2 flex gap-1 transition ${
            editMode ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
          }`}
        >
          <button
            type="button"
            onClick={onPick}
            className="bg-white/80 text-slate-900 text-xs px-2 py-1 rounded"
          >
            Change
          </button>
          <button
            type="button"
            onClick={onRemove}
            className="bg-white/80 text-red-600 text-xs px-2 py-1 rounded"
          >
            Remove
          </button>
        </div>
      )}
    </div>
  );
}

function FavoritePickerModal({
  isOpen,
  onClose,
  collection,
  onSelect,
}: {
  isOpen: boolean;
  onClose: () => void;
  collection: ProfileMovie[];
  onSelect: (movieId: string) => void;
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white rounded-2xl p-6 w-full max-w-md max-h-[70vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-slate-900">Pick a favorite</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700">✕</button>
        </div>

        {collection.length === 0 ? (
          <p className="text-sm text-slate-500">Log a movie first to be able to favorite it.</p>
        ) : (
          <div className="space-y-2">
            {collection.map((movie) => (
              <button
                key={movie.id}
                type="button"
                onClick={() => onSelect(movie.id)}
                className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-slate-100 text-left"
              >
                <div className="w-10 h-14 relative rounded overflow-hidden bg-slate-200 shrink-0">
                  {movie.posterPath && (
                    <Image src={movie.posterPath} alt={movie.movieTitle} fill className="object-cover" />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900 truncate">{movie.movieTitle}</p>
                  {movie.rating != null && (
                    <p className="text-xs text-slate-500">{movie.rating}/10</p>
                  )}
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function ProfileHeaderCard({
  profile,
  isOwnProfile,
  editMode,
  onToggleEdit,
}: {
  profile: ProfileData;
  isOwnProfile: boolean;
  editMode: boolean;
  onToggleEdit: () => void;
}) {
  return (
    <div className="bg-white rounded-2xl overflow-hidden border border-slate-200/80 mb-8">
      {/* Cover banner */}
      <div className="relative h-32 md:h-40 bg-gradient-to-br from-[#004826] via-[#046b38] to-[#0a2e20]" />

      <div className="px-5 md:px-8 pb-5 md:pb-6">
        <div className="flex items-end justify-between -mt-10 md:-mt-12">
          {/* Avatar overlapping the banner */}
          <div className="w-20 h-20 md:w-24 md:h-24 rounded-full border-4 border-white overflow-hidden relative bg-emerald-800 shrink-0 shadow-sm">
            {profile.image ? (
              <Image src={profile.image} alt={profile.username} fill className="object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-white text-3xl font-bold">
                {profile.username.charAt(0).toUpperCase()}
              </div>
            )}
          </div>

          {isOwnProfile && (
            <button
              type="button"
              onClick={onToggleEdit}
              className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full border text-sm font-semibold transition ${
                editMode
                  ? 'bg-[#009951] border-[#009951] text-white'
                  : 'bg-white border-[#009951] text-[#009951] hover:bg-[#009951]/5'
              }`}
            >
              {editMode ? 'Done' : 'Edit'}
              <Pencil className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="mt-3">
          <p className="text-lg font-semibold text-slate-900">@{profile.username}</p>
          <p className="text-sm text-slate-500">{profile.collection.length} movies logged</p>
        </div>
      </div>
    </div>
  );
}

export default function ProfileView({ profile, isOwnProfile, session }: ProfileViewProps) {
  const [favorites, setFavorites] = useState(profile.favorites);
  const [pickerSlot, setPickerSlot] = useState<number | null>(null);
  const [editMode, setEditMode] = useState(false);
  const { showToast } = useToast();

  const handleSelect = async (movieId: string) => {
    if (pickerSlot == null) return;
    const slot = pickerSlot;
    setPickerSlot(null);

    const picked = profile.collection.find((m) => m.id === movieId) ?? null;
    const previous = favorites;

    setFavorites((prev) => {
      const next = [...prev];
      // Clear the movie from any other slot it may have occupied
      for (let i = 0; i < next.length; i++) {
        if (next[i]?.id === movieId) next[i] = null;
      }
      next[slot - 1] = picked;
      return next;
    });

    const res = await setFavorite(movieId, slot);
    if (!res.success) {
      setFavorites(previous);
      showToast(res.error || 'Failed to set favorite', 'error');
    }
  };

  const handleRemove = async (slot: number) => {
    const movie = favorites[slot - 1];
    if (!movie) return;

    const previous = favorites;
    setFavorites((prev) => {
      const next = [...prev];
      next[slot - 1] = null;
      return next;
    });

    const res = await clearFavorite(movie.id);
    if (!res.success) {
      setFavorites(previous);
      showToast(res.error || 'Failed to remove favorite', 'error');
    }
  };

  return (
    <main className="p-5 md:p-8 2xl:p-10 max-w-[1920px] mx-auto w-full min-h-screen">
      <div className="sticky top-0 z-30 bg-white/80 backdrop-blur-md -mx-5 md:-mx-8 2xl:-mx-10 px-5 md:px-8 2xl:px-10 py-3 md:py-4">
        <AppHeader session={session} />
      </div>

      <div className="mt-5 md:mt-6">
        <ProfileHeaderCard
          profile={profile}
          isOwnProfile={isOwnProfile}
          editMode={editMode}
          onToggleEdit={() => setEditMode((v) => !v)}
        />

        <section className="mb-10">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Favorites</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {favorites.map((movie, index) => (
              <FavoriteSlot
                key={index}
                movie={movie}
                isOwnProfile={isOwnProfile}
                editMode={editMode}
                onPick={() => setPickerSlot(index + 1)}
                onRemove={() => handleRemove(index + 1)}
              />
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Collection</h2>
          {profile.collection.length === 0 ? (
            <p className="text-sm text-slate-400">No movies logged yet.</p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {profile.collection.map((movie) => (
                <div key={movie.id} className="bg-[#E4E4E6] rounded-xl p-3">
                  <div className="aspect-[2/3] relative rounded-lg overflow-hidden bg-slate-700 mb-2">
                    {movie.posterPath ? (
                      <Image src={movie.posterPath} alt={movie.movieTitle} fill className="object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-white text-xl font-bold bg-emerald-800">
                        {movie.movieTitle.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>
                  <p className="text-sm font-semibold text-slate-900 truncate">{movie.movieTitle}</p>
                  {movie.rating != null && (
                    <p className="text-xs text-[#009951] font-medium">{movie.rating}/10</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <FavoritePickerModal
        isOpen={pickerSlot != null}
        onClose={() => setPickerSlot(null)}
        collection={profile.collection}
        onSelect={handleSelect}
      />
    </main>
  );
}
