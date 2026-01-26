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
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-gray-900/80 backdrop-blur-xl border-b border-gray-700/50">
        <div className="max-w-7xl mx-auto px-4 py-4 md:py-5">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <span className="text-4xl">🎬</span>
              <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">MovieMatch</h1>
            </div>

            {/* Navigation */}
            <nav className="flex flex-wrap items-center gap-2 md:gap-4">
              <button
                onClick={() => handleNavigate('/favorites')}
                className="px-4 py-2 rounded-lg bg-gray-800/50 hover:bg-purple-600/50 text-gray-300 hover:text-white transition-all duration-300 text-sm md:text-base"
              >
                ⭐ Favoritos
              </button>
              <button
                onClick={() => handleNavigate('/matches')}
                className="px-4 py-2 rounded-lg bg-gray-800/50 hover:bg-purple-600/50 text-gray-300 hover:text-white transition-all duration-300 text-sm md:text-base"
              >
                💑 Matches
              </button>
              <button
                onClick={() => handleNavigate('/profile')}
                className="px-4 py-2 rounded-lg bg-gray-800/50 hover:bg-purple-600/50 text-gray-300 hover:text-white transition-all duration-300 text-sm md:text-base"
              >
                👤 {user?.username || 'Perfil'}
              </button>
              <button
                onClick={handleLogout}
                className="px-4 py-2 rounded-lg bg-red-600/50 hover:bg-red-700 text-white transition-all duration-300 text-sm md:text-base font-semibold"
              >
                🚪 Salir
              </button>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8 md:py-12">
        {/* Search Bar */}
        <form onSubmit={handleSearch} className="mb-10 animate-fade-in">
          <div className="flex flex-col md:flex-row gap-3">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="🔍 Busca una película..."
              className="input-field flex-1 text-base"
            />
            <button
              type="submit"
              className="btn-primary px-8 whitespace-nowrap"
            >
              Buscar
            </button>
          </div>
        </form>

        {/* Tabs */}
        {activeTab !== 'search' && (
          <div className="flex gap-3 mb-10 flex-wrap">
            <button
              onClick={() => setActiveTab('popular')}
              className={`px-6 py-3 rounded-lg font-semibold transition-all duration-300 ${
                activeTab === 'popular'
                  ? 'bg-gradient-to-r from-purple-600 to-purple-500 text-white shadow-lg'
                  : 'bg-gray-800/50 text-gray-300 hover:bg-gray-700/50'
              }`}
            >
              🔥 Populares
            </button>
            <button
              onClick={() => setActiveTab('upcoming')}
              className={`px-6 py-3 rounded-lg font-semibold transition-all duration-300 ${
                activeTab === 'upcoming'
                  ? 'bg-gradient-to-r from-purple-600 to-purple-500 text-white shadow-lg'
                  : 'bg-gray-800/50 text-gray-300 hover:bg-gray-700/50'
              }`}
            >
              🚀 Próximas
            </button>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="text-center py-20">
            <div className="inline-block text-5xl animate-spin mb-4">⏳</div>
            <p className="text-gray-400 text-lg">Buscando películas increíbles...</p>
          </div>
        )}

        {/* Movies Grid */}
        {!loading && movies.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-5 animate-fade-in">
            {movies.map((movie) => (
              <div
                key={movie.id}
                className="group card relative overflow-hidden cursor-pointer transform transition-all duration-300 hover:scale-110 hover:shadow-2xl"
                onClick={() => handleNavigate(`/movie/${movie.id}`)}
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
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-3">
                    <h3 className="font-bold text-white text-sm line-clamp-2">{movie.title}</h3>
                    <p className="text-xs text-gray-300 line-clamp-2 mt-1">{movie.overview}</p>
                  </div>

                  {/* Favorite Button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFavorite(movie.id);
                    }}
                    className="absolute top-2 right-2 p-2 bg-black/50 hover:bg-black/80 rounded-lg transition-all duration-300 text-xl hover:scale-125"
                  >
                    {favoriteIds.includes(movie.id) ? '⭐' : '☆'}
                  </button>

                  {/* Rating Badge */}
                  <div className="absolute bottom-2 left-2 bg-yellow-500/90 rounded-lg px-2 py-1 text-xs font-bold text-black">
                    ⭐ {movie.vote_average.toFixed(1)}
                  </div>
                </div>

                {/* Info */}
                <div className="p-3">
                  <h3 className="font-semibold text-white text-sm line-clamp-2 group-hover:text-purple-400 transition-colors">{movie.title}</h3>
                  <p className="text-xs text-gray-400 mt-1">{new Date(movie.release_date).getFullYear()}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && movies.length === 0 && (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🎭</div>
            <p className="text-gray-400 text-lg">No se encontraron películas</p>
            <p className="text-gray-500 text-sm mt-2">Intenta con otro término de búsqueda</p>
          </div>
        )}
      </main>
    </div>
  );
}
