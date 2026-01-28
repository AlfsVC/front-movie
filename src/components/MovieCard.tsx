import { motion } from 'framer-motion';
import { Star, Calendar, Heart } from 'lucide-react';
import { cn } from '../lib/utils';

interface Movie {
  id: number;
  title: string;
  posterPath?: string;
  poster_path?: string;
  overview?: string;
  description?: string;
  releaseDate?: string;
  release_date?: string;
  voteAverage?: number;
  vote_average?: number;
}

interface MovieCardProps {
  movie: Movie;
  isFavorite: boolean;
  onToggleFavorite: (id: number) => void;
  onClick: () => void;
  hideActions?: boolean;
}

export default function MovieCard({ movie, isFavorite, onToggleFavorite, onClick, hideActions = false }: MovieCardProps) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ y: -5 }}
      className="group relative bg-slate-900 rounded-2xl overflow-hidden shadow-lg border border-slate-800 hover:border-violet-500/30 transition-all duration-300 cursor-pointer"
      onClick={onClick}
    >
      {/* Image Container */}
      <div className="relative aspect-[2/3] overflow-hidden">
        {(movie.posterPath || movie.poster_path) ? (
          <img
            src={`https://image.tmdb.org/t/p/w500${movie.posterPath || movie.poster_path}`}
            alt={movie.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-slate-800 text-slate-600">
            <span className="text-4xl">🎬</span>
          </div>
        )}

        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent opacity-60 group-hover:opacity-80 transition-opacity duration-300" />

        {/* Top Badges */}
        <div className="absolute top-3 left-3 flex gap-2">
            <div className="flex items-center gap-1 bg-black/60 backdrop-blur-md px-2 py-1 rounded-lg border border-white/10">
                <Star size={12} className="text-yellow-400 fill-yellow-400" />
                <span className="text-xs font-bold text-white">{(movie.voteAverage || movie.vote_average || 0).toFixed(1)}</span>
            </div>
        </div>

        {/* Favorite Button */}
        {!hideActions && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(movie.id);
          }}
          className={cn(
            "absolute top-3 right-3 p-2 rounded-full backdrop-blur-md transition-all duration-300 z-10",
            isFavorite 
                ? "bg-fuchsia-500 text-white shadow-lg shadow-fuchsia-500/30" 
                : "bg-black/40 text-white/70 hover:bg-black/60 hover:text-white"
          )}
        >
          <Heart size={18} className={cn(isFavorite && "fill-current")} />
        </button>
        )}
      </div>

      {/* Content */}
      <div className="absolute bottom-0 left-0 right-0 p-4 transform translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
        <h3 className="text-lg font-bold text-white line-clamp-1 mb-1 group-hover:text-violet-300 transition-colors">
            {movie.title}
        </h3>
        
        <div className="flex items-center gap-2 text-xs text-slate-400 mb-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-75">
            {(movie.releaseDate || movie.release_date) && (
                <span className="flex items-center gap-1">
                    <Calendar size={12} />
                    {new Date(movie.releaseDate || movie.release_date || '').getFullYear()}
                </span>
            )}
        </div>

        <p className="text-xs text-slate-300 line-clamp-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-100">
            {(movie.overview || movie.description) || "Sin descripción disponible."}
        </p>
      </div>
    </motion.div>
  );
}
