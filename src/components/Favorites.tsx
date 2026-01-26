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
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-gray-900/80 backdrop-blur-xl border-b border-gray-700/50">
        <div className="max-w-7xl mx-auto px-4 py-4 md:py-5">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-3 text-2xl md:text-3xl font-bold hover:opacity-80 transition"
          >
            <span>←</span>
            <span>🎬</span>
            <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">MovieMatch</span>
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 md:py-12">
        {/* Title */}
        <div className="mb-10 animate-fade-in">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-2">
            ⭐ Mis Películas Favoritas
          </h1>
          <p className="text-gray-400">Tus películas guardadas y recomendaciones</p>
        </div>

        {/* Error message */}
        {error && (
          <div className="bg-red-500/20 border border-red-500/50 text-red-200 px-4 py-3 rounded-lg mb-8 animate-fade-in">
            <span className="font-semibold">⚠️</span> {error}
          </div>
        )}

        {/* Loading state */}
        {loading ? (
          <div className="text-center py-20">
            <div className="inline-block text-5xl animate-spin mb-4">⏳</div>
            <p className="text-gray-400 text-lg">Cargando tus favoritos...</p>
          </div>
        ) : favorites.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-5 animate-fade-in">
            {favorites.map((movie) => (
              <div
                key={movie.id}
                className="group card relative overflow-hidden cursor-pointer transform transition-all duration-300 hover:scale-110 hover:shadow-2xl"
              >
                {/* Image Container */}
                <div className="relative aspect-[2/3] bg-gradient-to-br from-gray-700 to-gray-800 overflow-hidden rounded-lg">
                  {movie.poster_path && (
                    <img
                      src={`https://image.tmdb.org/t/p/w342${movie.poster_path}`}
                      alt={movie.title}
                      className="w-full h-full object-cover group-hover:scale-125 transition-transform duration-300"
                      loading="lazy"
                    />
                  )}
                  {!movie.poster_path && (
                    <div className="w-full h-full flex items-center justify-center text-4xl bg-gray-700">
                      🎬
                    </div>
                  )}

                  {/* Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-between p-3">
                    <div></div>
                    <div>
                      <h3 className="font-bold text-white text-sm line-clamp-2">{movie.title}</h3>
                      <p className="text-xs text-gray-300 line-clamp-2 mt-1">{movie.overview}</p>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          removeFavorite(movie.id);
                        }}
                        className="btn-danger w-full text-sm py-2 mt-3"
                      >
                        🗑️ Eliminar
                      </button>
                    </div>
                  </div>

                  {/* Rating Badge */}
                  <div className="absolute top-2 left-2 bg-purple-600/90 rounded-lg px-2 py-1 text-xs font-bold text-white">
                    ⭐ {movie.vote_average.toFixed(1)}
                  </div>
                </div>

                {/* Info */}
                <div className="p-3">
                  <h3 className="font-semibold text-white text-sm line-clamp-2 group-hover:text-purple-400 transition-colors">{movie.title}</h3>
                  <button
                    onClick={() => removeFavorite(movie.id)}
                    className="mt-2 w-full px-3 py-1 bg-red-600/50 hover:bg-red-700 text-white text-xs rounded transition-all"
                  >
                    ❌ Eliminar
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">💔</div>
            <p className="text-gray-400 text-xl mb-2">No tienes películas favoritas</p>
            <p className="text-gray-500 text-sm mb-8">Explora películas y agrega tus favoritas</p>
            <button
              onClick={() => navigate('/')}
              className="btn-primary inline-block"
            >
              🎬 Explorar películas
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
