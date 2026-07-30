const TMDB_API_KEY = process.env.NEXT_PUBLIC_TMDB_API_KEY;
const TMDB_BASE_URL = 'https://api.themoviedb.org/3';

export interface Provider {
  provider_id: number;
  provider_name: string;
  logo_path: string;
}

export interface ProvidersData {
  flatrate?: Provider[];
  rent?: Provider[];
  buy?: Provider[];
  link?: string;
}

export interface MovieDetails {
  id: number;
  title: string;
  backdropUrl: string;
  overview: string;
  releaseDate: string;
  providers?: ProvidersData;
}

export async function getMovieDetails(tmdbId: number): Promise<MovieDetails> {
  const res = await fetch(
    `${TMDB_BASE_URL}/movie/${tmdbId}?api_key=${TMDB_API_KEY}&append_to_response=watch/providers`,
    { next: { revalidate: 3600 } } // Cache for 1 hour
  );

  if (!res.ok) {
    throw new Error(`Failed to fetch movie data from TMDB for ID: ${tmdbId}`);
  }

  const data = await res.json();

  // Extract providers for preferred regions (CA or US)
  const providerData = data['watch/providers']?.results?.CA || data['watch/providers']?.results?.US;

  return {
    id: data.id,
    title: data.title,
    backdropUrl: data.backdrop_path
      ? `https://image.tmdb.org/t/p/original${data.backdrop_path}`
      : '/fallback-hero.jpg',
    overview: data.overview,
    releaseDate: data.release_date,
    providers: providerData || null,
  };
}