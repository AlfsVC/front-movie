import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { moviesService, favoritesService } from '../services/api';
import { useAuthStore } from '../stores/authStore';

interface Movie {
  id: number;
  title: string;
  poster_path: string;
  overview: string;
  release_date: string;
  vote_average: number;
  genre_ids: number[];
}

export default function Home() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const [movies, setMovies] = useState<Movie[]>([]);
  const [search, setSearch] = useState('');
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

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!search.trim()) return;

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

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleNavigate = (path: string) => {
    navigate(path);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-black">
      {/* Header */}
      <header className="bg-gray-800/50 backdrop-blur border-b border-gray-700">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-white">🎬 MovieMatch</h1>
          </div>

          <nav className="flex items-center gap-4">
            <button
              onClick={() => handleNavigate('/favorites')}
              className="text-gray-300 hover:text-white transition"
            >
              ⭐ Favoritos
            </button>
            <button
              onClick={() => handleNavigate('/matches')}
              className="text-gray-300 hover:text-white transition"
            >
              💑 Matches
            </button>
            <button
              onClick={() => handleNavigate('/profile')}
              className="text-gray-300 hover:text-white transition"
            >
              👤 {user?.username || 'Perfil'}
            </button>
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition"
            >
              Salir
            </button>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Search Bar */}
        <form onSubmit={handleSearch} className="mb-8">
          <div className="flex gap-2">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Busca una película..."
              className="flex-1 px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-purple-500"
            />
            <button
              type="submit"
              className="px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-lg transition"
            >
              Buscar
            </button>
          </div>
        </form>

        {/* Tabs */}
        {activeTab !== 'search' && (
          <div className="flex gap-4 mb-8">
            <button
              onClick={() => setActiveTab('popular')}
              className={`px-4 py-2 rounded-lg font-semibold transition ${
                activeTab === 'popular'
                  ? 'bg-purple-600 text-white'
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              Populares
            </button>
            <button
              onClick={() => setActiveTab('upcoming')}
              className={`px-4 py-2 rounded-lg font-semibold transition ${
                activeTab === 'upcoming'
                  ? 'bg-purple-600 text-white'
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              Próximas
            </button>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="text-center py-12">
            <div className="inline-block animate-spin">⏳</div>
            <p className="text-gray-400 mt-4">Cargando películas...</p>
          </div>
        )}

        {/* Movies Grid */}
        {!loading && movies.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {movies.map((movie) => (
              <div
                key={movie.id}
                className="group bg-gray-800 rounded-lg overflow-hidden hover:scale-105 transition cursor-pointer"
                onClick={() => handleNavigate(`/movie/${movie.id}`)}
              >
                <div className="relative aspect-video bg-gray-700 overflow-hidden">
                  {movie.poster_path && (
                    <img
                      src={`https://image.tmdb.org/t/p/w342${movie.poster_path}`}
                      alt={movie.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition"
                    />
                  )}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFavorite(movie.id);
                    }}
                    className="absolute top-2 right-2 p-2 bg-black/50 rounded-lg hover:bg-black/80 transition"
                  >
                    {favoriteIds.includes(movie.id) ? '⭐' : '☆'}
                  </button>
                </div>
                <div className="p-4">
                  <h3 className="font-semibold text-white mb-2 line-clamp-2">{movie.title}</h3>
                  <p className="text-sm text-gray-400 mb-2 line-clamp-2">{movie.overview}</p>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-yellow-500">⭐ {movie.vote_average.toFixed(1)}</span>
                    <span className="text-xs text-gray-500">{new Date(movie.release_date).getFullYear()}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && movies.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-400 text-lg">No se encontraron películas</p>
          </div>
        )}
      </main>
    </div>
  );
}
