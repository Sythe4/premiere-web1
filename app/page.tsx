"use client";

import { useState, useEffect } from "react";
import { getShowsBatch } from "@/lib/api";
import { sortShowsByAirdate } from "@/lib/utils";
import ShowCard from "@/components/ShowCard";
import Link from "next/link";
import { Plus, Tv } from "lucide-react";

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

export default function Home() {
  const [shows, setShows] = useState<ShowData[]>([]);
  const [loading, setLoading] = useState(true);
  const [following, setFollowing] = useState<Set<number>>(new Set());

  // Load followed shows from localStorage and fetch their data
  useEffect(() => {
    async function loadShows() {
      setLoading(true);
      try {
        const stored = localStorage.getItem("followed-shows");
        const followedIds: number[] = stored ? JSON.parse(stored) : [];
        setFollowing(new Set(followedIds));

        if (followedIds.length > 0) {
          const showsData = await getShowsBatch(followedIds);
          const sorted = sortShowsByAirdate(showsData);
          setShows(sorted);
        } else {
          setShows([]);
        }
      } catch (error) {
        console.error("Failed to load shows:", error);
      } finally {
        setLoading(false);
      }
    }

    loadShows();
  }, []);

  function handleRemoveShow(showId: number) {
    const newFollowing = new Set(following);
    newFollowing.delete(showId);
    setFollowing(newFollowing);
    localStorage.setItem("followed-shows", JSON.stringify([...newFollowing]));

    const newShows = shows.filter((show) => show.id !== showId);
    setShows(newShows);
  }

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Header */}
      <div className="border-b border-zinc-800 bg-zinc-950 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Tv size={32} className="text-blue-500" />
              <h1 className="text-3xl font-bold">Project Chronos</h1>
            </div>
            <Link
              href="/search"
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg font-semibold transition-colors"
            >
              <Plus size={20} />
              Add Show
            </Link>
          </div>
          <p className="text-gray-400">
            {following.size === 0
              ? "No shows followed yet. Start adding shows to track new episodes!"
              : `Following ${following.size} show${following.size !== 1 ? "s" : ""}`}
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {loading ? (
          <div className="flex items-center justify-center py-24">
            <div className="text-center">
              <Tv className="mx-auto mb-4 text-gray-600 animate-pulse" size={48} />
              <p className="text-gray-400">Loading your shows...</p>
            </div>
          </div>
        ) : shows.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24">
            <Tv className="mb-4 text-gray-600" size={48} />
            <h2 className="text-2xl font-bold mb-2">No Shows Yet</h2>
            <p className="text-gray-400 mb-6">
              Start following your favorite TV shows to see their next air dates
            </p>
            <Link
              href="/search"
              className="bg-blue-600 hover:bg-blue-700 px-6 py-3 rounded-lg font-semibold transition-colors"
            >
              Search for Shows
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {shows.map((show) => (
              <ShowCard
                key={show.id}
                {...show}
                onRemove={handleRemoveShow}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
