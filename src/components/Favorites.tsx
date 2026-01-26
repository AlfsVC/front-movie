import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { favoritesService, moviesService } from '../services/api';
import { motion } from 'framer-motion';
import { Heart, ArrowLeft } from 'lucide-react';
import MovieCard from './MovieCard';
import { Button } from './ui/Button';

interface Movie {
  id: number;
  title: string;
  posterPath?: string;
  poster_path?: string;
  overview?: string;
  description?: string;
  voteAverage?: number;
  vote_average?: number;
}

export default function Favorites() {
  const navigate = useNavigate();
  const [favorites, setFavorites] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadFavorites();
  }, []);

  const loadFavorites = async () => {
    try {
      setLoading(true);
      const response = await favoritesService.getAll();
      
      const favoriteMovies = await Promise.all(
        response.data.map((fav: any) => moviesService.getDetails(fav.movieId))
      );
      
      setFavorites(favoriteMovies.map((res) => res.data));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const removeFavorite = async (movieId: number) => {
    try {
      await favoritesService.delete(movieId);
      setFavorites((prev) => prev.filter((m) => m.id !== movieId));
    } catch (err) {
      console.error('Error removing favorite');
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)} className="rounded-full w-10 h-10 p-0">
            <ArrowLeft size={20} />
        </Button>
        <div>
            <h1 className="text-3xl font-bold text-white flex items-center gap-3">
                <Heart className="text-fuchsia-500 fill-fuchsia-500" />
                Mis Favoritos
            </h1>
            <p className="text-slate-400 mt-1">Colección personal de películas</p>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="aspect-[2/3] rounded-2xl bg-slate-800/50 animate-pulse" />
          ))}
        </div>
      ) : favorites.length > 0 ? (
        <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6"
        >
          {favorites.map((movie) => (
            <MovieCard
              key={movie.id}
              movie={movie}
              isFavorite={true}
              onToggleFavorite={removeFavorite}
              onClick={() => {}}
            />
          ))}
        </motion.div>
      ) : (
        <div className="text-center py-32 bg-slate-900/30 rounded-3xl border border-dashed border-slate-800">
          <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-slate-800/50 mb-6">
            <Heart size={40} className="text-slate-600" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">Aún no tienes favoritos</h2>
          <p className="text-slate-400 mb-8 max-w-md mx-auto">
            Explora el catálogo y guarda las películas que más te gusten para verlas después.
          </p>
          <Button onClick={() => navigate('/')}>
            Explorar Películas
          </Button>
        </div>
      )}
    </div>
  );
}
