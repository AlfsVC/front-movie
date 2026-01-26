import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { favoritesService, moviesService } from '../services/api';

interface Movie {
  id: number;
  title: string;
  poster_path: string;
  overview: string;
  vote_average: number;
}

export default function Favorites() {
  const navigate = useNavigate();
  const [favorites, setFavorites] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadFavorites();
  }, []);

  const loadFavorites = async () => {
    try {
      setLoading(true);
      const response = await favoritesService.getAll();
      
      // Obtener detalles de cada película
      const favoriteMovies = await Promise.all(
        response.data.map((fav: any) => moviesService.getDetails(fav.movieId))
      );
      
      setFavorites(favoriteMovies.map((res) => res.data));
    } catch (err) {
      setError('Error al cargar favoritos');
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
      setError('Error al eliminar favorito');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-black">
      <header className="bg-gray-800/50 backdrop-blur border-b border-gray-700">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <button
            onClick={() => navigate('/')}
            className="text-2xl font-bold text-white hover:text-gray-300 transition"
          >
            ← 🎬 MovieMatch
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-white mb-8">⭐ Mis Películas Favoritas</h1>

        {error && (
          <div className="bg-red-500/10 border border-red-500 text-red-500 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        {loading ? (
          <div className="text-center py-12">
            <p className="text-gray-400">Cargando favoritos...</p>
          </div>
        ) : favorites.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {favorites.map((movie) => (
              <div
                key={movie.id}
                className="bg-gray-800 rounded-lg overflow-hidden hover:scale-105 transition"
              >
                <div className="relative aspect-video bg-gray-700">
                  {movie.poster_path && (
                    <img
                      src={`https://image.tmdb.org/t/p/w342${movie.poster_path}`}
                      alt={movie.title}
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>
                <div className="p-4">
                  <h3 className="font-semibold text-white mb-2 line-clamp-2">{movie.title}</h3>
                  <p className="text-sm text-gray-400 mb-4 line-clamp-2">{movie.overview}</p>
                  <div className="flex justify-between items-center gap-2">
                    <span className="text-sm text-yellow-500">⭐ {movie.vote_average.toFixed(1)}</span>
                    <button
                      onClick={() => removeFavorite(movie.id)}
                      className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white text-sm rounded transition"
                    >
                      Eliminar
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-gray-400 text-lg">No tienes películas favoritas</p>
            <button
              onClick={() => navigate('/')}
              className="mt-4 px-6 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition"
            >
              Explorar películas
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
