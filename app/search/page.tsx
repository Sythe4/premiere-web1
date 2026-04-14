"use client";

import { useState, useEffect } from "react";
import { searchShows } from "@/lib/api";
import Link from "next/link";
import { Search, Plus, ArrowLeft } from "lucide-react";
import Image from "next/image";

interface SearchResult {
  id: number;
  name: string;
  image?: {
    original?: string;
  };
  summary?: string;
}

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [followed, setFollowed] = useState<Set<number>>(new Set());

  // Load followed shows from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem("followed-shows");
    if (stored) {
      try {
        setFollowed(new Set(JSON.parse(stored)));
      } catch (e) {
        console.error("Failed to load followed shows:", e);
      }
    }
  }, []);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (query.trim()) {
        performSearch();
      } else {
        setResults([]);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  async function performSearch() {
    setLoading(true);
    try {
      const searchResults = await searchShows(query);
      setResults(searchResults);
    } catch (error) {
      console.error("Search failed:", error);
    } finally {
      setLoading(false);
    }
  }

  function toggleFollow(showId: number) {
    const newFollowed = new Set(followed);
    if (newFollowed.has(showId)) {
      newFollowed.delete(showId);
    } else {
      newFollowed.add(showId);
    }
    setFollowed(newFollowed);
    localStorage.setItem("followed-shows", JSON.stringify([...newFollowed]));
  }

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Header */}
      <div className="border-b border-zinc-800 bg-zinc-950">
        <div className="max-w-6xl mx-auto px-4 py-6">
          <Link
            href="/"
            className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-4"
          >
            <ArrowLeft size={18} />
            Back to Dashboard
          </Link>
          <h1 className="text-3xl font-bold mb-4">Search Shows</h1>

          {/* Search Input */}
          <div className="relative">
            <Search
              className="absolute left-3 top-3 text-gray-500"
              size={20}
            />
            <input
              type="text"
              placeholder="Search for a TV show..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-700 rounded-lg pl-10 pr-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>
      </div>

      {/* Results */}
      <div className="max-w-6xl mx-auto px-4 py-8">
        {loading && (
          <div className="text-center text-gray-400">Searching...</div>
        )}

        {!loading && results.length === 0 && query && (
          <div className="text-center text-gray-400">No results found</div>
        )}

        {!loading && results.length > 0 && (
          <div>
            <p className="text-gray-400 mb-6">
              Found {results.length} result{results.length !== 1 ? "s" : ""}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {results.map((show) => (
                <div
                  key={show.id}
                  className="bg-zinc-900 rounded-lg overflow-hidden hover:border-zinc-700 border border-zinc-800 transition-colors"
                >
                  {/* Show Image */}
                  {show.image?.original && (
                    <div className="relative w-full h-48 bg-zinc-800">
                      <Image
                        src={show.image.original}
                        alt={show.name}
                        fill
                        className="object-cover"
                      />
                    </div>
                  )}

                  {/* Content */}
                  <div className="p-4">
                    <h3 className="text-lg font-bold text-white mb-3 line-clamp-2">
                      {show.name}
                    </h3>

                    {show.summary && (
                      <p
                        className="text-sm text-gray-400 mb-4 line-clamp-2"
                        dangerouslySetInnerHTML={{
                          __html: show.summary,
                        }}
                      />
                    )}

                    {/* Follow Button */}
                    <button
                      onClick={() => toggleFollow(show.id)}
                      className={`w-full py-2 px-4 rounded-lg font-semibold transition-colors flex items-center justify-center gap-2 ${
                        followed.has(show.id)
                          ? "bg-blue-600 hover:bg-blue-700 text-white"
                          : "bg-zinc-800 hover:bg-zinc-700 text-gray-200"
                      }`}
                    >
                      <Plus size={18} />
                      {followed.has(show.id) ? "Following" : "Follow"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {!query && (
          <div className="text-center py-12">
            <Search className="mx-auto mb-4 text-gray-600" size={48} />
            <p className="text-gray-400">
              Start typing to search for TV shows...
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
