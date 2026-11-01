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
  posterUrl: string | null;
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
    posterUrl: data.poster_path
      ? `https://image.tmdb.org/t/p/w500${data.poster_path}`
      : null,
    overview: data.overview,
    releaseDate: data.release_date,
    providers: providerData || null,
  };
}

export interface PopularMovie {
  id: number;
  title: string;
  backdropPath: string | null;
}

// Fetches several pages of TMDB's "popular" list to build a pool to pick the daily movie from.
export async function getPopularMovies(pageCount = 3): Promise<PopularMovie[]> {
  const pages = await Promise.all(
    Array.from({ length: pageCount }, (_, i) =>
      fetch(`${TMDB_BASE_URL}/movie/popular?api_key=${TMDB_API_KEY}&page=${i + 1}`, {
        next: { revalidate: 3600 },
      }).then((res) => {
        if (!res.ok) throw new Error('Failed to fetch popular movies from TMDB');
        return res.json();
      })
    )
  );

  return pages
    .flatMap((page) => page.results ?? [])
    .filter((movie) => movie.backdrop_path)
    .map((movie) => ({
      id: movie.id,
      title: movie.title,
      backdropPath: `https://image.tmdb.org/t/p/original${movie.backdrop_path}`,
    }));
}