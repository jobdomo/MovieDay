'use client';

import Image from 'next/image';
import { X } from 'lucide-react';

interface Provider {
  provider_id: number;
  provider_name: string;
  logo_path: string;
}

interface ProvidersData {
  flatrate?: Provider[];
  rent?: Provider[];
  buy?: Provider[];
  link?: string;
}

interface WhereToWatchModalProps {
  isOpen: boolean;
  onClose: () => void;
  movieTitle: string;
  providers: ProvidersData | null;
}

const fadeStyles = `
  @keyframes fadeIn {
    from { opacity: 0; }
    to   { opacity: 1; }
  }
  @keyframes slideUp {
    from { opacity: 0; transform: translateY(12px); }
    to   { opacity: 1; transform: translateY(0); }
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

export function WhereToWatchModal({
  isOpen,
  onClose,
  movieTitle,
  providers,
}: WhereToWatchModalProps) {
  if (!isOpen) return null;

  const hasProviders = providers && (providers.flatrate?.length || providers.rent?.length || providers.buy?.length);

  return (
    <>
      <style>{fadeStyles}</style>

      {/* Backdrop Overlay */}
      <div
        className="animate-fade-in fixed inset-0 bg-black/40 z-40"
        onClick={onClose}
      />

      {/* Modal wrapper — centers the panel */}
      <div className="fixed inset-0 flex items-center justify-center z-50 pointer-events-none px-4">
        <div className="animate-slide-up pointer-events-auto w-full max-w-lg max-h-[80vh] overflow-y-auto bg-[#0f0f11]/90 border border-white/10 rounded-2xl">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-start justify-between mb-5">
            <div>
              <h2 className="text-lg font-bold text-white">Where to Watch</h2>
              <p className="text-white/50 text-sm mt-0.5">{movieTitle}</p>
            </div>
            <button
              onClick={onClose}
              className="text-white/40 hover:text-white/80 transition-colors p-1 -mr-1"
            >
              <X size={20} />
            </button>
          </div>

          {/* Divider */}
          <div className="h-px bg-white/10 mb-5" />

          {/* Content */}
          {!hasProviders ? (
            <div className="text-center py-10">
              <p className="text-white/50 text-sm">
                Not currently available to stream in your region
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Stream / Subscription */}
              {providers.flatrate && providers.flatrate.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold text-white/50 uppercase tracking-widest mb-3">
                    Stream
                  </h3>
                  <div className="flex flex-wrap gap-3">
                    {providers.flatrate.map((provider) => (
                      <ProviderCard key={provider.provider_id} provider={provider} />
                    ))}
                  </div>
                </div>
              )}

              {/* Rent / Buy */}
              {(providers.rent?.length || providers.buy?.length) ? (
                <div>
                  <h3 className="text-xs font-semibold text-white/50 uppercase tracking-widest mb-3">
                    Rent / Buy
                  </h3>
                  <div className="flex flex-wrap gap-3">
                    {providers.rent?.map((provider) => (
                      <ProviderCard key={`rent-${provider.provider_id}`} provider={provider} />
                    ))}
                    {providers.buy?.map((provider) => (
                      <ProviderCard key={`buy-${provider.provider_id}`} provider={provider} />
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          )}

          {/* Attribution */}
          <p className="text-xs text-white/25 text-center mt-6">
            Data provided by JustWatch
          </p>
        </div>
        </div>
      </div>
    </>
  );
}

function ProviderCard({ provider }: { provider: Provider }) {
  const logoUrl = `https://image.tmdb.org/t/p/w92${provider.logo_path}`;

  return (
    <div className="flex flex-col items-center gap-1.5 w-16">
      <div className="relative w-12 h-12 rounded-xl overflow-hidden border border-white/10">
        <Image
          src={logoUrl}
          alt={provider.provider_name}
          fill
          className="object-cover"
        />
      </div>
      <span className="text-[10px] text-center text-white/50 leading-tight line-clamp-2">
        {provider.provider_name}
      </span>
    </div>
  );
}

