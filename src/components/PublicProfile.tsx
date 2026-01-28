import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { usersService } from '../services/api';
import { Film } from 'lucide-react';
import MovieCard from './MovieCard';

interface UserProfilePublic {
  id: string;
  username: string;
  firstName: string;
  lastName: string;
  bio?: string;
  profileImage?: string;
  backgroundImage?: string;
  favorites?: { movie: any }[];
}

export default function PublicProfile() {
  const { username } = useParams();
  const [user, setUser] = useState<UserProfilePublic | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const res = await usersService.getPublicProfile(username!);
        const cacheBuster = Date.now();
        const profileImage = res.data.profileImage ? `${res.data.profileImage}?t=${cacheBuster}` : res.data.profileImage;
        const backgroundImage = res.data.backgroundImage ? `${res.data.backgroundImage}?t=${cacheBuster}` : res.data.backgroundImage;
        setUser({ ...res.data, profileImage, backgroundImage });
      } finally {
        setLoading(false);
      }
    };
    if (username) load();
  }, [username]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-16 h-16 border-4 border-violet-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <div className="relative rounded-3xl overflow-hidden bg-slate-900 border border-white/10 shadow-2xl">
        <div className="h-48 bg-gradient-to-r from-violet-900/50 to-fuchsia-900/50 relative group">
          <div
            className="absolute inset-0 bg-cover bg-center transition-all duration-500"
            style={{
              backgroundImage: `url(${user.backgroundImage || 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=2070&auto=format&fit=crop'})`,
              opacity: user.backgroundImage ? 1 : 0.2
            }}
          />
          {(!user.backgroundImage) && (
            <div className="absolute inset-0 bg-black/20 mix-blend-overlay"></div>
          )}
        </div>

        <div className="px-8 pb-8">
          <div className="relative -mt-20 flex flex-col md:flex-row items-end md:items-end gap-6">
            <div className="relative group">
              <div className="w-40 h-40 rounded-full border-4 border-slate-900 bg-slate-800 overflow-hidden shadow-xl">
                {user.profileImage ? (
                  <img src={user.profileImage} alt={user.username} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-violet-500 to-fuchsia-500 text-white text-5xl font-bold">
                    {user.firstName?.[0]}{user.lastName?.[0]}
                  </div>
                )}
              </div>
            </div>

            <div className="flex-1 mb-2 text-center md:text-left">
              <h1 className="text-3xl font-bold text-white">{user.firstName} {user.lastName}</h1>
              <p className="text-violet-400 font-medium">@{user.username}</p>
              {user.bio && (
                <p className="text-slate-300 mt-2 max-w-2xl">{user.bio}</p>
              )}
            </div>
          </div>
        </div>
      </div>

      <div>
        <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
          <Film className="text-fuchsia-500" />
          Películas Favoritas
        </h2>
        
        {user.favorites && user.favorites.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {user.favorites.map((fav) => (
              <MovieCard
                key={fav.movie.id}
                movie={fav.movie}
                isFavorite={true}
                onToggleFavorite={() => {}}
                onClick={() => {}}
                hideActions={true}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-slate-900/30 rounded-2xl border border-dashed border-slate-800">
            <p className="text-slate-400">Este usuario aún no tiene películas favoritas.</p>
          </div>
        )}
      </div>
    </div>
  );
}
