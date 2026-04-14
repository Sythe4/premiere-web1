// TVmaze API helper functions
interface ShowData {
  id: number;
  name: string;
  nextAirDate: string | null;
  season: number | null;
  episode: number | null;
  network: string | null;
  status: string | null;
  image?: string;
}

interface TVmazeShow {
  id: number;
  name: string;
  status: string;
  image?: {
    original?: string;
  };
  _links?: {
    self?: {
      href: string;
    };
  };
}

interface TVmazeEpisode {
  season: number;
  number: number;
  airdate: string | null;
}

interface TVmazeEpisodeData {
  episodes: TVmazeEpisode[];
}

/**
 * Fetches show details by ID and returns next airdate info
 */
export async function getShowDetails(showId: number): Promise<ShowData | null> {
  try {
    // Fetch show info
    const showResponse = await fetch(`https://api.tvmaze.com/shows/${showId}`);
    if (!showResponse.ok) throw new Error(`Failed to fetch show ${showId}`);
    const show: TVmazeShow = await showResponse.json();

    // Fetch episodes for the show
    const episodesResponse = await fetch(
      `https://api.tvmaze.com/shows/${showId}/episodes`
    );
    if (!episodesResponse.ok) throw new Error(`Failed to fetch episodes for ${showId}`);
    const episodes: TVmazeEpisode[] = await episodesResponse.json();

    // Find next episode (first one with airdate >= today)
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let nextEpisode = episodes.find((ep) => {
      if (!ep.airdate) return false;
      const airdateObj = new Date(ep.airdate);
      return airdateObj >= today;
    });

    // If no future episode, get the last aired one
    if (!nextEpisode && episodes.length > 0) {
      nextEpisode = episodes[episodes.length - 1];
    }

    return {
      id: show.id,
      name: show.name,
      nextAirDate: nextEpisode?.airdate || null,
      season: nextEpisode?.season || null,
      episode: nextEpisode?.number || null,
      network: show.status || null,
      status: show.status,
      image: show.image?.original,
    };
  } catch (error) {
    console.error(`Error fetching show ${showId}:`, error);
    return null;
  }
}

/**
 * Search for shows by query string
 */
export async function searchShows(query: string): Promise<TVmazeShow[]> {
  if (!query.trim()) return [];

  try {
    const response = await fetch(
      `https://api.tvmaze.com/search/shows?q=${encodeURIComponent(query)}`
    );
    if (!response.ok) throw new Error("Failed to search shows");

    const results = await response.json();
    return results.map((result: { show: TVmazeShow }) => result.show);
  } catch (error) {
    console.error("Error searching shows:", error);
    return [];
  }
}

/**
 * Fetch multiple shows in batch
 */
export async function getShowsBatch(showIds: number[]): Promise<ShowData[]> {
  const results = await Promise.all(showIds.map((id) => getShowDetails(id)));
  return results.filter((result): result is ShowData => result !== null);
}
