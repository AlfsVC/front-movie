import { useState, useEffect } from 'react';
import { usersService } from '../services/api';
import { useAuthStore } from '../stores/authStore';
import { motion } from 'framer-motion';
import { Camera, Edit2, Film, Save } from 'lucide-react';
import MovieCard from './MovieCard';
import { Button } from './ui/Button';
import { Input } from './ui/Input';

interface UserProfile {
  id: string;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  bio?: string;
  profileImage?: string;
  backgroundImage?: string;
  favorites: { movie: any }[];
}

export default function Profile() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    bio: '',
    profileImage: '',
    username: ''
  });

  const { updateUser } = useAuthStore();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  
  // New state for background image
  const [selectedBgFile, setSelectedBgFile] = useState<File | null>(null);
  const [bgPreviewUrl, setBgPreviewUrl] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadProfile();
  }, []);

  useEffect(() => {
    if (selectedFile) {
      const objectUrl = URL.createObjectURL(selectedFile);
      setPreviewUrl(objectUrl);
      return () => URL.revokeObjectURL(objectUrl);
    }
  }, [selectedFile]);

  useEffect(() => {
    if (selectedBgFile) {
      const objectUrl = URL.createObjectURL(selectedBgFile);
      setBgPreviewUrl(objectUrl);
      return () => URL.revokeObjectURL(objectUrl);
    }
  }, [selectedBgFile]);

  const loadProfile = async () => {
    try {
      setLoading(true);
      const response = await usersService.getProfile();
      const cacheBuster = Date.now();
      const profileImage = response.data.profileImage
        ? `${response.data.profileImage}?t=${cacheBuster}`
        : response.data.profileImage || '';
      const backgroundImage = response.data.backgroundImage
        ? `${response.data.backgroundImage}?t=${cacheBuster}`
        : response.data.backgroundImage || '';

      setUser({
        ...response.data,
        profileImage,
        backgroundImage,
      });

      setFormData({
        firstName: response.data.firstName || '',
        lastName: response.data.lastName || '',
        bio: response.data.bio || '',
        profileImage: profileImage || '',
        username: response.data.username || ''
      });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleBgFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedBgFile(e.target.files[0]);
    }
  };

  const handleRemoveBackground = async () => {
    try {
      setSaving(true);
      const response = await usersService.updateProfile({ backgroundImage: null });
      const cacheBuster = Date.now();
      const updatedBackgroundImage = response.data.backgroundImage
        ? `${response.data.backgroundImage}?t=${cacheBuster}`
        : null;
      setUser(prev => prev ? { ...prev, backgroundImage: updatedBackgroundImage || undefined } : { ...response.data, backgroundImage: updatedBackgroundImage || undefined });
      updateUser({
        firstName: response.data.firstName,
        lastName: response.data.lastName,
        username: response.data.username,
        profileImage: response.data.profileImage,
        backgroundImage: updatedBackgroundImage || undefined,
        bio: response.data.bio
      });
      setSelectedBgFile(null);
      setBgPreviewUrl(null);
    } catch (err) {
      console.error('Error removing background');
    } finally {
      setSaving(false);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      let dataToSend: any;

      if (selectedFile || selectedBgFile) {
        // Usar FormData si hay archivo(s)
        const formDataObj = new FormData();
        formDataObj.append('username', formData.username);
        formDataObj.append('firstName', formData.firstName);
        formDataObj.append('lastName', formData.lastName);
        formDataObj.append('bio', formData.bio);
        // formDataObj.append('email', formData.email); // Opcional, si se permite editar
        
        if (selectedFile) {
          formDataObj.append('profileImage', selectedFile);
        }
        
        if (selectedBgFile) {
          formDataObj.append('backgroundImage', selectedBgFile);
        }
        
        dataToSend = formDataObj;
      } else {
        // Usar JSON normal si no hay archivo (o si solo se editó texto/url)
        dataToSend = formData;
      }

      const response = await usersService.updateProfile(dataToSend);
      const cacheBuster = Date.now();
      const updatedProfileImage = response.data.profileImage
        ? `${response.data.profileImage}?t=${cacheBuster}`
        : response.data.profileImage;
      const updatedBackgroundImage = response.data.backgroundImage
        ? `${response.data.backgroundImage}?t=${cacheBuster}`
        : response.data.backgroundImage;

      const mergedUser = {
        ...response.data,
        profileImage: updatedProfileImage,
        backgroundImage: updatedBackgroundImage,
      };

      setUser(prev => prev ? { ...prev, ...mergedUser } : mergedUser);
      
      // Actualizar estado global de autenticación
      updateUser({
        firstName: response.data.firstName,
        lastName: response.data.lastName,
        username: response.data.username,
        profileImage: updatedProfileImage,
        backgroundImage: updatedBackgroundImage,
        bio: response.data.bio
      });

      setEditing(false);
      setSelectedFile(null);
      setPreviewUrl(null);
      setSelectedBgFile(null);
      setBgPreviewUrl(null);
    } catch (err) {
      console.error('Error updating profile');
    } finally {
      setSaving(false);
    }
  };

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
      {/* Header Profile */}
      <div className="relative rounded-3xl overflow-hidden bg-slate-900 border border-white/10 shadow-2xl">
        {/* Banner/Background */}
        <div className="h-48 bg-gradient-to-r from-violet-900/50 to-fuchsia-900/50 relative group">
          <div 
            className="absolute inset-0 bg-cover bg-center transition-all duration-500"
            style={{ 
              backgroundImage: `url(${bgPreviewUrl || user.backgroundImage || 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=2070&auto=format&fit=crop'})`,
              opacity: user.backgroundImage || bgPreviewUrl ? 1 : 0.2
            }} 
          />
          {(!user.backgroundImage && !bgPreviewUrl) && (
            <div className="absolute inset-0 bg-black/20 mix-blend-overlay"></div>
          )}
          
          {editing && (
            <label className="absolute top-4 right-4 p-2 bg-black/50 hover:bg-black/70 text-white rounded-full cursor-pointer backdrop-blur-sm border border-white/20 transition-all z-20">
              <input 
                type="file" 
                className="hidden" 
                accept="image/*"
                onChange={handleBgFileSelect}
              />
              <Camera className="w-5 h-5" />
              <span className="sr-only">Cambiar fondo</span>
            </label>
          )}
          {editing && (user.backgroundImage || bgPreviewUrl) && (
            <button
              type="button"
              onClick={handleRemoveBackground}
              className="absolute top-4 left-4 px-3 py-1.5 bg-red-600/80 hover:bg-red-700 text-white rounded-full text-sm border border-white/20 transition-all z-20"
              disabled={saving}
            >
              Quitar fondo
            </button>
          )}
        </div>

        <div className="px-4 pb-6 md:px-8 md:pb-8">
          <div className="relative -mt-20 flex flex-col items-center md:flex-row md:items-end gap-6">
            {/* Avatar */}
            <div className="relative group">
              <div className="w-40 h-40 rounded-full border-4 border-slate-900 bg-slate-800 overflow-hidden shadow-xl">
                {previewUrl ? (
                   <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
                ) : user.profileImage ? (
                  <img src={user.profileImage} alt={user.username} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-violet-500 to-fuchsia-500 text-white text-5xl font-bold">
                    {user.firstName?.[0]}{user.lastName?.[0]}
                  </div>
                )}
              </div>
              {editing && (
                <>
                <label className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-full cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity z-10">
                   <input 
                      type="file" 
                      className="hidden" 
                      accept="image/*"
                      onChange={handleFileSelect}
                   />
                   <Camera className="text-white w-8 h-8" />
                </label>
                <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 bg-violet-600 text-white text-xs px-2 py-1 rounded-full whitespace-nowrap opacity-100 shadow-lg z-20 pointer-events-none">
                  Cambiar foto
                </div>
                </>
              )}
            </div>

            {/* Info */}
            <div className="flex-1 mb-2 text-center md:text-left">
              <h1 className="text-3xl font-bold text-white">{user.firstName} {user.lastName}</h1>
              <p className="text-violet-400 font-medium">@{user.username}</p>
              {user.bio && !editing && (
                <p className="text-slate-300 mt-2 max-w-2xl">{user.bio}</p>
              )}
            </div>

            {/* Actions */}
            <div className="mb-4">
              {!editing ? (
                <Button onClick={() => setEditing(true)} variant="secondary" className="gap-2">
                  <Edit2 size={18} />
                  Editar Perfil
                </Button>
              ) : (
                <div className="flex gap-2">
                   {/* Actions handled in form below */}
                </div>
              )}
            </div>
          </div>

          {/* Edit Form */}
          {editing && (
            <motion.form 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              onSubmit={handleUpdate}
              className="mt-6 md:mt-8 p-4 md:p-6 bg-white/5 rounded-2xl border border-white/10 space-y-4"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-1">Nombre</label>
                  <Input 
                    value={formData.firstName}
                    onChange={(e) => setFormData({...formData, firstName: e.target.value})}
                    placeholder="Tu nombre"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-1">Apellido</label>
                  <Input 
                    value={formData.lastName}
                    onChange={(e) => setFormData({...formData, lastName: e.target.value})}
                    placeholder="Tu apellido"
                  />
                </div>
                <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Username</label>
                <Input 
                  value={formData.username}
                  onChange={(e) => setFormData({...formData, username: e.target.value})}
                  placeholder="Username"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-400 mb-1">Bio</label>
                  <textarea 
                    value={formData.bio}
                    onChange={(e) => setFormData({...formData, bio: e.target.value})}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-violet-500 outline-none resize-none h-24"
                    placeholder="Cuéntanos sobre ti..."
                  />
                </div>
              </div>
              <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-2">
                <Button type="button" variant="ghost" onClick={() => setEditing(false)} className="w-full sm:w-auto">
                  Cancelar
                </Button>
                <Button type="submit" className="bg-violet-600 hover:bg-violet-700 w-full sm:w-auto" isLoading={saving}>
                  <Save size={18} className="mr-2" />
                  Guardar Cambios
                </Button>
              </div>
            </motion.form>
          )}
        </div>
      </div>

      {/* Favorites Section */}
      <div>
        <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
          <Film className="text-fuchsia-500" />
          Mis Películas Favoritas
        </h2>
        
        {user.favorites && user.favorites.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {user.favorites.map((fav) => (
              <MovieCard
                key={fav.movie.id}
                movie={fav.movie}
                isFavorite={true}
                onToggleFavorite={() => {}} // Read only in profile or navigate to favorites to manage
                onClick={() => {}}
                hideActions={true} // Optional: hide like/unlike buttons here? Maybe keeps it clean.
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-slate-900/30 rounded-2xl border border-dashed border-slate-800">
            <p className="text-slate-400">Aún no tienes películas favoritas.</p>
          </div>
        )}
      </div>
    </div>
  );
}
