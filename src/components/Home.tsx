import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { moviesService, favoritesService } from '../services/api';
import { Search, Flame, Calendar as CalendarIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Input } from './ui/Input';
import MovieCard from './MovieCard';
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
  genreIds?: number[];
  genre_ids?: number[];
}

export default function Home() {
  const navigate = useNavigate();
  const [movies, setMovies] = useState<Movie[]>([]);
  const [search, setSearch] = useState('');
  const [suggestions, setSuggestions] = useState<Movie[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [loading, setLoading] = useState(false);
  const [favoriteIds, setFavoriteIds] = useState<number[]>([]);
  const [activeTab, setActiveTab] = useState<'search' | 'popular' | 'upcoming'>('popular');

  useEffect(() => {
    loadFavorites();
    if (activeTab === 'popular') {
      loadPopular();
    } else if (activeTab === 'upcoming') {
      loadUpcoming();
    }
  }, [activeTab]);

  useEffect(() => {
    const delayDebounceFn = setTimeout(async () => {
      if (search.trim().length > 2) {
        try {
          const response = await moviesService.search(search);
          setSuggestions(response.data.slice(0, 5));
          setShowSuggestions(true);
        } catch (error) {
          console.error('Error fetching suggestions:', error);
        }
      } else {
        setSuggestions([]);
        setShowSuggestions(false);
      }
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [search]);

  const loadFavorites = async () => {
    try {
      const response = await favoritesService.getAll();
      const ids = response.data.map((fav: any) => fav.movieId);
      setFavoriteIds(ids);
    } catch (error) {
      console.error('Error loading favorites:', error);
    }
  };

  const loadPopular = async () => {
    setLoading(true);
    try {
      const response = await moviesService.getPopular();
      setMovies(response.data);
    } catch (error) {
      console.error('Error loading popular movies:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadUpcoming = async () => {
    setLoading(true);
    try {
      const response = await moviesService.getUpcoming();
      setMovies(response.data);
    } catch (error) {
      console.error('Error loading upcoming movies:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!search.trim()) return;

    setShowSuggestions(false);
    setLoading(true);
    setActiveTab('search');
    try {
      const response = await moviesService.search(search);
      setMovies(response.data);
    } catch (error) {
      console.error('Error searching movies:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleFavorite = async (movieId: number) => {
    try {
      if (favoriteIds.includes(movieId)) {
        await favoritesService.delete(movieId);
        setFavoriteIds((prev) => prev.filter((id) => id !== movieId));
      } else {
        await favoritesService.add(movieId);
        setFavoriteIds((prev) => [...prev, movieId]);
      }
    } catch (error) {
      console.error('Error toggling favorite:', error);
    }
  };

  return (
    <div className="space-y-8">
      {/* Hero Section / Search */}
      <div className="relative z-20 p-8 md:p-12 text-center">
        <div className="absolute inset-0 rounded-3xl overflow-hidden bg-gradient-to-r from-violet-900/50 to-fuchsia-900/50 border border-white/10 shadow-2xl">
          <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1536440136628-849c177e76a1?q=80&w=2525&auto=format&fit=crop')] bg-cover bg-center opacity-10 mix-blend-overlay"></div>
        </div>
        <div className="relative z-10 max-w-2xl mx-auto space-y-6">
          <h1 className="text-4xl md:text-5xl font-bold text-white">
            Encuentra tu próxima <span className="text-gradient">película favorita</span>
          </h1>
          <p className="text-slate-300 text-lg">Explora miles de títulos y compártelos con tus amigos.</p>
          
          <form onSubmit={handleSearch} className="relative max-w-lg mx-auto">
            <Input 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onFocus={() => { if (search.trim().length > 2) setShowSuggestions(true); }}
                onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                placeholder="Buscar películas..." 
                className="bg-white/10 border-white/20 text-white placeholder:text-white/50 backdrop-blur-md h-14 pl-12 rounded-full shadow-xl focus:bg-white/20 transition-all"
                icon={<Search className="text-white/70" />}
            />

            {/* Autocomplete Dropdown */}
            <AnimatePresence>
              {showSuggestions && suggestions.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="absolute top-full left-0 right-0 mt-2 bg-slate-900/95 backdrop-blur-xl border border-white/10 rounded-xl overflow-hidden shadow-2xl z-50 text-left"
                >
                  {suggestions.map((movie) => (
                    <div
                      key={movie.id}
                      onClick={() => {
                        navigate(`/movie/${movie.id}`);
                        setSearch('');
                        setShowSuggestions(false);
                      }}
                      className="flex items-center gap-4 p-3 hover:bg-white/10 cursor-pointer transition-colors border-b border-white/5 last:border-0"
                    >
                      <div className="w-10 h-14 bg-slate-800 rounded overflow-hidden flex-shrink-0">
                        {(movie.posterPath || movie.poster_path) ? (
                          <img
                            src={`https://image.tmdb.org/t/p/w92${movie.posterPath || movie.poster_path}`}
                            alt={movie.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-slate-800">
                            <Search size={16} className="text-slate-500" />
                          </div>
                        )}
                      </div>
                      <div>
                        <h4 className="text-white font-medium text-sm line-clamp-1">{movie.title}</h4>
                        <p className="text-slate-400 text-xs">
                          {new Date(movie.releaseDate || movie.release_date || Date.now()).getFullYear()}
                        </p>
                      </div>
                    </div>
                  ))}
                  <div
                    onClick={() => handleSearch()}
                    className="p-3 text-center text-sm text-violet-400 hover:text-violet-300 hover:bg-white/5 cursor-pointer transition-colors font-medium"
                  >
                    Ver todos los resultados para "{search}"
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </form>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-4 overflow-x-auto no-scrollbar pb-2">
        <button
          onClick={() => setActiveTab('popular')}
          className={cn(
            "flex items-center gap-2 px-6 py-3 rounded-full font-medium transition-all whitespace-nowrap",
            activeTab === 'popular'
              ? "bg-white text-slate-900 shadow-lg shadow-white/10"
              : "bg-slate-800/50 text-slate-400 hover:bg-slate-800 hover:text-white"
          )}
        >
          <Flame size={18} className={activeTab === 'popular' ? "text-orange-500" : ""} />
          Populares
        </button>
        <button
          onClick={() => setActiveTab('upcoming')}
          className={cn(
            "flex items-center gap-2 px-6 py-3 rounded-full font-medium transition-all whitespace-nowrap",
            activeTab === 'upcoming'
              ? "bg-white text-slate-900 shadow-lg shadow-white/10"
              : "bg-slate-800/50 text-slate-400 hover:bg-slate-800 hover:text-white"
          )}
        >
          <CalendarIcon size={18} className={activeTab === 'upcoming' ? "text-blue-500" : ""} />
          Próximamente
        </button>
        {activeTab === 'search' && (
            <div className="px-6 py-3 rounded-full bg-violet-600/20 text-violet-300 border border-violet-600/30 flex items-center gap-2">
                <Search size={16} />
                Resultados de búsqueda
            </div>
        )}
      </div>

      {/* Content Grid */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
          {[...Array(10)].map((_, i) => (
            <div key={i} className="aspect-[2/3] rounded-2xl bg-slate-800/50 animate-pulse" />
          ))}
        </div>
      ) : (
        <AnimatePresence mode="wait">
            {movies.length > 0 ? (
                <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6"
                >
                {movies.map((movie) => (
                    <MovieCard
                    key={movie.id}
                    movie={movie}
                    isFavorite={favoriteIds.includes(movie.id)}
                    onToggleFavorite={toggleFavorite}
                    onClick={() => navigate(`/movie/${movie.id}`)}
                    />
                ))}
                </motion.div>
            ) : (
                <div className="text-center py-20">
                    <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-slate-800/50 mb-4">
                        <Search size={32} className="text-slate-500" />
                    </div>
                    <h3 className="text-xl font-medium text-white">No se encontraron películas</h3>
                    <p className="text-slate-400 mt-2">Intenta con otra búsqueda o categoría</p>
                </div>
            )}
        </AnimatePresence>
      )}
    </div>
  );
}
