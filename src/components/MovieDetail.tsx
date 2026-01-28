import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { moviesService, favoritesService } from '../services/api';

interface Movie {
  id: number;
  tmdbId?: number;
  title: string;
  posterPath?: string;
  poster_path?: string;
  overview?: string;
  description?: string;
  releaseDate?: string;
  release_date?: string;
  vote_average?: number;
  rating?: number;
  runtime?: number;
  genres?: any[];
}

export default function MovieDetail() {
  const navigate = useNavigate();
  const { movieId } = useParams<{ movieId: string }>();
  const [movie, setMovie] = useState<Movie | null>(null);
  const [loading, setLoading] = useState(true);
  const [isFavorite, setIsFavorite] = useState(false);
  const [, setError] = useState<string | null>(null);

  useEffect(() => {
    loadMovieDetails();
  }, [movieId]);

  const loadMovieDetails = async () => {
    try {
      setLoading(true);
      setError(null);
      if (movieId) {
        const response = await moviesService.getDetails(parseInt(movieId));
        console.log('Movie data:', response.data);
        setMovie(response.data);
        
        // Verificar si es favorito
        try {
          const checkResponse = await favoritesService.check(parseInt(movieId));
          setIsFavorite(checkResponse.data.isFavorite || false);
        } catch {
          setIsFavorite(false);
        }
      }
    } catch (error: any) {
      console.error('Error loading movie:', error);
      setError(error.response?.data?.error || 'Error al cargar la película');
    } finally {
      setLoading(false);
    }
  };

  const toggleFavorite = async () => {
    try {
      if (movieId) {
        if (isFavorite) {
          await favoritesService.delete(parseInt(movieId));
        } else {
          await favoritesService.add(parseInt(movieId));
        }
        setIsFavorite(!isFavorite);
      }
    } catch (error) {
      console.error('Error toggling favorite:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block text-5xl animate-spin mb-4">⏳</div>
          <p className="text-gray-400 text-lg">Cargando detalles de la película...</p>
        </div>
      </div>
    );
  }

  if (!movie) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">😕</div>
          <p className="text-gray-400 text-lg mb-4">Película no encontrada</p>
          <button
            onClick={() => navigate('/')}
            className="btn-primary"
          >
            Volver al inicio
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-gray-900/80 backdrop-blur-xl border-b border-gray-700/50">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-lg hover:opacity-80 transition text-gray-300"
          >
            ← Volver
          </button>
        </div>
      </header>

      {/* Movie Detail */}
      <main className="max-w-5xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 animate-fade-in">
          {/* Poster */}
          <div className="md:col-span-1">
            <div className="relative rounded-lg overflow-hidden shadow-2xl">
              {(movie.posterPath || movie.poster_path) ? (
                <img
                  src={`https://image.tmdb.org/t/p/w500${movie.posterPath || movie.poster_path}`}
                  alt={movie.title}
                  className="w-full h-auto"
                />
              ) : (
                <div className="w-full aspect-[2/3] bg-gray-700 flex items-center justify-center text-6xl">
                  🎬
                </div>
              )}
              
              {/* Rating Badge */}
              <div className="absolute top-4 right-4 bg-yellow-500/90 rounded-lg px-3 py-2 text-center">
                <div className="text-sm font-bold text-black">⭐</div>
                <div className="text-xl font-bold text-black">{(movie.rating || movie.vote_average || 0).toFixed(1)}</div>
              </div>
            </div>

            {/* Favorite Button */}
            <button
              onClick={toggleFavorite}
              className={`w-full mt-6 py-3 px-4 rounded-lg font-semibold transition-all duration-300 flex items-center justify-center gap-2 ${
                isFavorite
                  ? 'btn-danger'
                  : 'bg-purple-600 hover:bg-purple-700 text-white'
              }`}
            >
              {isFavorite ? '❌ Eliminar de favoritos' : '⭐ Agregar a favoritos'}
            </button>
          </div>

          {/* Details */}
          <div className="md:col-span-2">
            <div className="space-y-6">
              {/* Title */}
              <div>
                <h1 className="text-4xl md:text-5xl font-bold text-white mb-2">
                  {movie.title}
                </h1>
                <p className="text-gray-400 text-lg">
                  {(movie.releaseDate || movie.release_date) ? new Date((movie.releaseDate || movie.release_date) as string).getFullYear() : ''}
                </p>
              </div>

              {/* Overview */}
              <div>
                <h2 className="text-xl font-semibold text-white mb-3">Sinopsis</h2>
                <p className="text-gray-300 leading-relaxed text-lg">
                  {movie.description || movie.overview}
                </p>
              </div>

              {/* Details Grid */}
              <div className="grid grid-cols-2 gap-4 py-6 border-t border-b border-gray-700">
                <div>
                  <p className="text-gray-400 text-sm">Fecha de estreno</p>
                  <p className="text-white text-lg font-semibold">
                    {(movie.releaseDate || movie.release_date) ? new Date((movie.releaseDate || movie.release_date) as string).toLocaleDateString('es-ES', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    }) : 'Fecha desconocida'}
                  </p>
                </div>
                {movie.runtime && (
                  <div>
                    <p className="text-gray-400 text-sm">Duración</p>
                    <p className="text-white text-lg font-semibold">{movie.runtime} minutos</p>
                  </div>
                )}
                <div>
                  <p className="text-gray-400 text-sm">Puntuación</p>
                  <p className="text-yellow-400 text-lg font-semibold">⭐ {(movie.rating || movie.vote_average || 0).toFixed(1)}/10</p>
                </div>
              </div>

              {/* Genres */}
              {movie.genres && movie.genres.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold text-white mb-3">Géneros</h3>
                  <div className="flex flex-wrap gap-2">
                    {movie.genres.map((genre: any) => (
                      <span
                        key={genre.id}
                        className="px-4 py-2 bg-purple-600/30 text-purple-200 rounded-full text-sm font-semibold border border-purple-500/50"
                      >
                        {genre.name}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-4 pt-6">
                <button
                  onClick={() => navigate('/')}
                  className="flex-1 btn-secondary"
                >
                  🏠 Volver al explorador
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
