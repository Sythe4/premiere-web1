"use client";

import { getShowStatus } from "@/lib/utils";
import { Trash2, Clock } from "lucide-react";
import Image from "next/image";

interface ShowCardProps {
  id: number;
  name: string;
  nextAirDate: string | null;
  season: number | null;
  episode: number | null;
  status: string | null;
  image?: string;
  onRemove: (id: number) => void;
}

export default function ShowCard({
  id,
  name,
  nextAirDate,
  season,
  episode,
  status,
  image,
  onRemove,
}: ShowCardProps) {
  const showStatus = getShowStatus(nextAirDate);

  const getBadgeColor = () => {
    switch (showStatus.status) {
      case "airing-tonight":
        return "bg-green-500 text-white";
      case "this-week":
        return "bg-yellow-500 text-black";
      case "upcoming":
        return "bg-blue-500 text-white";
      case "tba":
        return "bg-gray-500 text-white";
      default:
        return "bg-gray-500 text-white";
    }
  };

  return (
    <div className="bg-zinc-900 rounded-lg overflow-hidden shadow-lg hover:shadow-xl transition-shadow border border-zinc-800">
      {/* Image Container */}
      {image && (
        <div className="relative w-full h-48 bg-zinc-800">
          <Image
            src={image}
            alt={name}
            fill
            className="object-cover"
          />
        </div>
      )}

      {/* Content */}
      <div className="p-4">
        {/* Header with Badge */}
        <div className="flex justify-between items-start gap-3 mb-3">
          <h3 className="text-lg font-bold text-white flex-1 line-clamp-2">
            {name}
          </h3>
          <button
            onClick={() => onRemove(id)}
            className="p-1.5 hover:bg-zinc-800 rounded-md transition-colors text-gray-400 hover:text-red-400"
            title="Remove from followed"
          >
            <Trash2 size={18} />
          </button>
        </div>

        {/* Status Badge */}
        <div className={`inline-block px-3 py-1 rounded-full text-sm font-semibold mb-3 ${getBadgeColor()}`}>
          {showStatus.label}
        </div>

        {/* Episode Info */}
        {season && episode ? (
          <div className="text-gray-300 text-sm mb-3 flex items-center gap-2">
            <Clock size={14} />
            Season {season}, Episode {episode}
          </div>
        ) : null}

        {/* Status Text */}
        {status && (
          <p className="text-gray-400 text-xs">
            Status: <span className="capitalize">{status}</span>
          </p>
        )}

        {/* Airdate */}
        {nextAirDate && (
          <p className="text-gray-400 text-xs mt-2">
            Airs: <span className="text-gray-200">{nextAirDate}</span>
          </p>
        )}
      </div>
    </div>
  );
}
