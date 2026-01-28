import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { matchesService, usersService, watchedService, authService, notificationService, friendsService } from '../services/api';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, Heart, Eye, MessageCircle, Plus, X, Play, Check, Copy, Share2, Bell, BellRing, Shuffle, StickyNote, Trash2, Camera } from 'lucide-react';
import Chat from './Chat';

interface User {
  id: string;
  username: string;
  firstName: string;
  lastName: string;
  email: string;
  profileImage?: string;
  backgroundImage?: string;
}

interface Match {
  id: string;
  user1Id: string;
  user2Id: string;
  status: 'pending' | 'accepted' | 'rejected' | 'PENDING' | 'ACCEPTED' | 'REJECTED';
  createdAt: string;
  backgroundImage?: string;
  user1?: User;
  user2?: User;
}

interface Movie {
  id: number;
  title: string;
  posterPath?: string;
  poster_path?: string;
  overview?: string;
  description?: string;
  voteAverage?: number;
  vote_average?: number;
  releaseDate?: string;
  release_date?: string;
}

interface Notification {
  id: string;
  type: 'MATCH_REQUEST' | 'MATCH_ACCEPTED' | 'MOVIE_WATCHED' | 'FRIEND_REQUEST' | 'FRIEND_ACCEPTED';
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
  data?: any;
}

export default function Matches() {
  const { user: currentUser } = useAuthStore();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'explore' | 'matches' | 'watched' | 'friends'>('explore');
  const [matches, setMatches] = useState<Match[]>([]);
  const [commonMovies, setCommonMovies] = useState<Movie[]>([]);
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);
  const [viewMode, setViewMode] = useState<'dashboard' | 'movie' | 'chat'>('dashboard');
  const [currentMovieIndex, setCurrentMovieIndex] = useState(0);
  const [users, setUsers] = useState<User[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [watchedMovies, setWatchedMovies] = useState<any[]>([]);
  const [inviteLoading, setInviteLoading] = useState(false);
  const [invitationCode, setInvitationCode] = useState<string>('');
  const [copySuccess, setCopySuccess] = useState(false);
  const [invitationInput, setInvitationInput] = useState<string>('');
  const [invitationError, setInvitationError] = useState<string>('');
  const [friends, setFriends] = useState<any[]>([]);
  const [friendRequests, setFriendRequests] = useState<any[]>([]);
  const [friendSearchResults, setFriendSearchResults] = useState<User[]>([]);
  const [friendSearchQuery, setFriendSearchQuery] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [newMatchAnimation] = useState(false);
  const [outgoingFriendRequests, setOutgoingFriendRequests] = useState<string[]>([]);
  const [selectedFriend, setSelectedFriend] = useState<any | null>(null);
  const [loadingNotes, setLoadingNotes] = useState(false);
  const [notes, setNotes] = useState<any[]>([]);
  const [newNote, setNewNote] = useState('');
  const [selectedMovieForNotes, setSelectedMovieForNotes] = useState<any | null>(null);
  const [showNotesModal, setShowNotesModal] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const loadMatches = async () => {
    try {
      const res = await matchesService.getAll();
      setMatches(res.data || []);
    } catch (err) {}
  };

  const loadFriends = async () => {
    try {
      const res = await friendsService.getAll();
      setFriends(res.data || []);
    } catch (err) {}
  };

  const loadFriendRequests = async () => {
    try {
      const res = await friendsService.getRequests();
      setFriendRequests(res.data || []);
    } catch (err) {}
  };

  const loadNotifications = async () => {
    try {
      const res = await notificationService.getAll();
      setNotifications(res.data || []);
    } catch (err) {}
  };

  useEffect(() => {
    loadMatches();
    loadFriends();
    loadFriendRequests();
    loadNotifications();
    authService.getInvitationCode().then((res) => {
      const data = (res as any).data;
      const code = (data?.invitationCode ?? data?.code ?? (typeof data === 'string' ? data : '')) as string;
      setInvitationCode(code);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    const id = setInterval(() => {
      loadMatches();
      loadFriends();
      loadFriendRequests();
      loadNotifications();
    }, 5000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    setOutgoingFriendRequests((prev) => prev.filter((u) => !friends.some((f: any) => f.partner?.username === u)));
  }, [friends]);

  const markNotificationAsRead = async (id: string) => {
    try {
      await notificationService.markAsRead(id);
      await loadNotifications();
    } catch (err) {}
  };

  const markAllAsRead = async () => {
    try {
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      await notificationService.markAllAsRead();
    } catch (err) {
      console.error('Error marking all as read:', err);
      loadNotifications();
    }
  };

  const toggleNotifications = () => {
    if (!showNotifications && unreadCount > 0) {
      markAllAsRead();
    }
    setShowNotifications(!showNotifications);
  };

  const searchUsers = async (query: string) => {
    try {
      if (!query.trim()) {
        setUsers([]);
        return;
      }
      const res = await usersService.search(query);
      setUsers(res.data || []);
    } catch (err) {}
  };

  const sendInvite = async (targetUserId: string) => {
    try {
      setInviteLoading(true);
      await matchesService.create(targetUserId);
      await loadMatches();
    } catch (err) {
      setInvitationError('Error al enviar invitación');
    } finally {
      setInviteLoading(false);
    }
  };

  const copyCodeToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(invitationCode || '');
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 1500);
    } catch (err) {}
  };

  const sendInvitationByCode = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setInviteLoading(true);
      setInvitationError('');
      const code = invitationInput.trim();
      if (!code) {
        setInvitationError('Ingresa un código válido');
        return;
      }
      const res = await authService.validateInvitationCode(code);
      const data = (res as any).data || {};
      const targetUsername = data.username || data.user?.username || data.targetUsername;
      if (!targetUsername) {
        setInvitationError('Código inválido');
        return;
      }
      await matchesService.createWithUsername(targetUsername);
      setInvitationInput('');
      await loadMatches();
    } catch (err: any) {
      setInvitationError(err?.response?.data?.error || 'No se pudo enviar la invitación');
    } finally {
      setInviteLoading(false);
    }
  };

  const acceptMatch = async (matchId: string) => {
    try {
      await matchesService.accept(matchId);
      await loadMatches();
    } catch (err) {}
  };

  const rejectMatch = async (matchId: string) => {
    try {
      await matchesService.reject(matchId);
      await loadMatches();
    } catch (err) {}
  };

  const loadCommonMovies = async (matchId: string) => {
    try {
      const res = await matchesService.getCommonMovies(matchId);
      setCommonMovies(res.data || []);
    } catch (err) {}
  };

  const loadWatchedMovies = async (matchId: string) => {
    try {
      const res = await watchedService.getAll(matchId);
      setWatchedMovies(res.data || []);
    } catch (err) {}
  };

  const pickRandomMovie = async () => {
    if (!selectedMatch) return;
    try {
      const res = await matchesService.getRandomMovie(selectedMatch.id);
      const randomMovie = (res as any).data;
      const idx = commonMovies.findIndex((m: any) => (m.id === randomMovie.id));
      if (idx >= 0) {
        setCurrentMovieIndex(idx);
      } else {
        const next = [...commonMovies, randomMovie];
        setCommonMovies(next);
        setCurrentMovieIndex(next.length - 1);
      }
      setViewMode('movie');
    } catch (err) {}
  };

  const markAsWatched = async () => {
    if (!selectedMatch) return;
    const movie = commonMovies[currentMovieIndex];
    if (!movie) return;
    try {
      await watchedService.add(movie.id, selectedMatch.id);
      await loadWatchedMovies(selectedMatch.id);
      setViewMode('dashboard');
    } catch (err) {}
  };

  const tryNextMovie = async () => {
    await pickRandomMovie();
  };

  const searchFriends = async (query: string) => {
    setFriendSearchQuery(query);
    if (!query.trim()) {
      setFriendSearchResults([]);
      return;
    }
    try {
      const res = await usersService.search(query);
      setFriendSearchResults(res.data || []);
    } catch (err) {
      console.error('Error buscando usuarios:', err);
    }
  };

  const sendFriendRequest = async (targetUsername: string) => {
    try {
      await friendsService.request(targetUsername);
      setOutgoingFriendRequests((prev) => Array.from(new Set([...prev, targetUsername])));
      setFriendSearchQuery('');
      setFriendSearchResults([]);
      await loadFriendRequests();
      alert('Solicitud enviada exitosamente');
    } catch (err: any) {
      console.error('Error enviando solicitud de amistad:', err);
      alert(err.response?.data?.error || 'Error enviando solicitud');
    }
  };

  const acceptFriendRequest = async (id: string) => {
    try {
      await friendsService.accept(id);
      await loadFriends();
      await loadFriendRequests();
    } catch (err) {
      console.error('Error aceptando solicitud:', err);
    }
  };

  const rejectFriendRequest = async (id: string) => {
    try {
      await friendsService.reject(id);
      await loadFriendRequests();
    } catch (err) {
      console.error('Error rechazando solicitud:', err);
    }
  };

  const removeFriendship = async (id: string) => {
    try {
      await friendsService.remove(id);
      await loadFriends();
    } catch (err) {
      console.error('Error eliminando amistad:', err);
    }
  };
  const pendingMatches = matches.filter(m => m.status?.toUpperCase() === 'PENDING');
  const currentMovie = commonMovies[currentMovieIndex];

  const loadNotes = async (matchId: string, movieId: number) => {
    try {
      setLoadingNotes(true);
      const res = await matchesService.getNotes(matchId);
      // Filtrar las notas para la película seleccionada si es necesario
      // O si el backend devuelve todas, filtrar aquí.
      // Asumamos que queremos mostrar las de esta película específica
      // Ojo: getNotes en api.ts llama a /matches/:matchId/notes que devuelve todas las notas del match.
      // Deberíamos filtrar por movieId aquí.
      const allNotes = res.data || [];
      const movieNotes = allNotes.filter((n: any) => n.movieId === movieId);
      setNotes(movieNotes);
    } catch (err) {
      console.error('Error cargando notas:', err);
    } finally {
      setLoadingNotes(false);
    }
  };

  const handleAddNote = async () => {
    if (!newNote.trim() || !selectedMatch || !selectedMovieForNotes) return;
    try {
      await matchesService.addNote(selectedMatch.id, selectedMovieForNotes.id, newNote);
      setNewNote('');
      await loadNotes(selectedMatch.id, selectedMovieForNotes.id);
    } catch (err) {
      console.error('Error agregando nota:', err);
    }
  };

  const handleDeleteNote = async (noteId: string) => {
    try {
      if (!selectedMatch) return;
      await matchesService.deleteNote(selectedMatch.id, noteId);
      if (selectedMatch && selectedMovieForNotes) {
        await loadNotes(selectedMatch.id, selectedMovieForNotes.id);
      }
    } catch (err) {
      console.error('Error eliminando nota:', err);
    }
  };

  const openNotesModal = (movie: any) => {
    if (!selectedMatch) return;
    setSelectedMovieForNotes(movie);
    setShowNotesModal(true);
    loadNotes(selectedMatch.id, movie.id);
  };

  const handleBackgroundUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedMatch) return;

    try {
      const formData = new FormData();
      formData.append('backgroundImage', file);

      const res = await matchesService.updateBackground(selectedMatch.id, formData);
      
      // Actualizar estado local para reflejar cambio inmediato
      // Añadimos un timestamp para evitar cache del navegador
      const newBgUrl = `${res.data.backgroundImage}?t=${Date.now()}`;
      
      const updatedMatch = { ...selectedMatch, backgroundImage: newBgUrl };
      setSelectedMatch(updatedMatch);
      
      // Actualizar en la lista de matches
      setMatches(prev => prev.map(m => m.id === updatedMatch.id ? updatedMatch : m));
    } catch (error) {
      console.error('Error uploading background:', error);
    }
  };

  return (
    <div className="space-y-8 px-3 sm:px-0">
      {/* Header con Notificaciones */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-rose-500 to-pink-500 flex items-center justify-center">
            <Users className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-white flex items-center gap-3">
              <Heart className="text-rose-500 fill-rose-500" />
              Matches
            </h1>
            <p className="text-slate-400 mt-1">Descubre películas con otros usuarios</p>
          </div>
        </div>

        {/* Botón de Notificaciones */}
        <div className="relative">
          <motion.button
            onClick={toggleNotifications}
            className="relative p-3 bg-slate-900/50 border border-slate-700 rounded-lg hover:border-violet-500/50 transition-all"
            animate={newMatchAnimation ? { scale: [1, 1.2, 1] } : {}}
          >
            {unreadCount > 0 ? (
              <BellRing className="w-6 h-6 text-violet-400" />
            ) : (
              <Bell className="w-6 h-6 text-slate-400" />
            )}
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
                {unreadCount}
              </span>
            )}
          </motion.button>

          {/* Panel de Notificaciones */}
          <AnimatePresence>
            {showNotifications && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                className="absolute md:right-0 right-2 left-2 md:left-auto mt-2 md:w-96 w-auto max-w-[calc(100vw-1rem)] bg-slate-900 border border-slate-700 rounded-lg shadow-2xl z-50 md:max-h-[500px] max-h-[70vh] overflow-hidden flex flex-col"
              >
                <div className="p-4 border-b border-slate-700 flex items-center justify-between">
                  <h3 className="font-semibold text-white">Notificaciones</h3>
                  {unreadCount > 0 && (
                    <button
                      onClick={markAllAsRead}
                      className="text-xs text-violet-400 hover:text-violet-300"
                    >
                      Marcar todas como leídas
                    </button>
                  )}
                </div>
                
                <div className="overflow-y-auto flex-1">
                  {notifications.length > 0 ? (
                    notifications.map((notification) => (
                      <div
                        key={notification.id}
                        className={`p-4 border-b border-slate-800 hover:bg-slate-800/50 cursor-pointer transition-colors ${
                          !notification.read ? 'bg-violet-500/10' : ''
                        }`}
                        onClick={() => {
                          markNotificationAsRead(notification.id);
                          if (notification.type === 'MATCH_REQUEST') {
                            setActiveTab('matches');
                            setShowNotifications(false);
                          }
                          if (notification.type === 'FRIEND_REQUEST') {
                            setActiveTab('friends');
                            setShowNotifications(false);
                          }
                        }}
                      >
                        <div className="flex items-start gap-3">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                            notification.type === 'MATCH_REQUEST' ? 'bg-yellow-500/20' :
                            notification.type === 'MATCH_ACCEPTED' ? 'bg-green-500/20' :
                            notification.type === 'FRIEND_REQUEST' ? 'bg-purple-500/20' :
                            notification.type === 'FRIEND_ACCEPTED' ? 'bg-green-500/20' :
                            'bg-blue-500/20'
                          }`}>
                            {notification.type === 'MATCH_REQUEST' && <MessageCircle className="w-5 h-5 text-yellow-400" />}
                            {notification.type === 'MATCH_ACCEPTED' && <Heart className="w-5 h-5 text-green-400" />}
                            {notification.type === 'MOVIE_WATCHED' && <Eye className="w-5 h-5 text-blue-400" />}
                            {notification.type === 'FRIEND_REQUEST' && <Users className="w-5 h-5 text-purple-400" />}
                            {notification.type === 'FRIEND_ACCEPTED' && <Check className="w-5 h-5 text-green-400" />}
                          </div>
                          <div className="flex-1">
                            <p className="text-white font-medium text-sm">{notification.title}</p>
                            <p className="text-slate-400 text-xs mt-1">{notification.message}</p>
                            <p className="text-slate-500 text-xs mt-2">
                              {new Date(notification.createdAt).toLocaleString('es-ES')}
                            </p>
                          </div>
                          {!notification.read && (
                            <div className="w-2 h-2 bg-violet-500 rounded-full"></div>
                          )}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="p-8 text-center text-slate-400">
                      <Bell className="w-12 h-12 mx-auto mb-2 opacity-50" />
                      <p>No tienes notificaciones</p>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Badge de Solicitudes Pendientes */}
      {pendingMatches.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-yellow-900/30 to-orange-900/30 border border-yellow-500/50 rounded-lg p-4 flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <BellRing className="w-6 h-6 text-yellow-400" />
            <div>
              <p className="text-white font-semibold">
                {pendingMatches.length} {pendingMatches.length === 1 ? 'solicitud pendiente' : 'solicitudes pendientes'}
              </p>
              <p className="text-yellow-200 text-sm">Revisa tus solicitudes de match</p>
            </div>
          </div>
          <button
            onClick={() => setActiveTab('matches')}
            className="px-4 py-2 bg-yellow-600 hover:bg-yellow-700 text-white rounded-lg font-medium transition-colors"
          >
            Ver solicitudes
          </button>
        </motion.div>
      )}

      {/* Tabs */}
      <div className="flex gap-1 sm:gap-2 border-b border-slate-700 overflow-x-auto pb-2 -mx-3 px-3 sm:mx-0 sm:px-0">
        {['explore', 'matches', 'watched', 'friends'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab as any)}
            className={`px-3 sm:px-4 py-2 sm:py-3 text-sm sm:text-base font-medium transition-colors border-b-2 relative shrink-0 whitespace-nowrap ${
              activeTab === tab
                ? 'text-white border-violet-500'
                : 'text-slate-400 border-transparent hover:text-white'
            }`}
          >
            {tab === 'explore' && (
              <>
                <span className="sm:hidden">🔍</span>
                <span className="hidden sm:inline">🔍 Explorar</span>
              </>
            )}
            {tab === 'matches' && (
              <>
                <span className="sm:hidden">💜 Matches</span>
                <span className="hidden sm:inline">💜 Mis Matches</span>
                {pendingMatches.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 sm:w-5 sm:h-5 bg-red-500 text-white text-[10px] sm:text-xs rounded-full flex items-center justify-center font-bold">
                    {pendingMatches.length}
                  </span>
                )}
              </>
            )}
            {tab === 'watched' && (
              <>
                <span className="sm:hidden">✅ Vistas</span>
                <span className="hidden sm:inline">✅ Vistas</span>
              </>
            )}
            {tab === 'friends' && (
              <>
                <span className="sm:hidden">👥 Amigos</span>
                <span className="hidden sm:inline">👥 Amigos</span>
                {friendRequests.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 sm:w-5 sm:h-5 bg-red-500 text-white text-[10px] sm:text-xs rounded-full flex items-center justify-center font-bold">
                    {friendRequests.length}
                  </span>
                )}
              </>
            )}
          </button>
        ))}
      </div>

      {/* Invitation Code Card */}
      {activeTab === 'explore' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-violet-500/20 to-pink-500/20 border border-violet-500/30 rounded-lg p-6 mb-6"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
            <div>
              <h3 className="text-white font-semibold mb-2 flex items-center gap-2">
                <Share2 size={20} />
                Comparte tu código de invitación
              </h3>
              <p className="text-slate-400 text-sm">Comparte tu código para que otros te inviten</p>
            </div>
            <div className="flex items-center gap-3 w-full md:w-auto">
              <div className="bg-slate-900/50 border border-slate-700 rounded-lg px-4 py-2 font-mono text-white font-bold text-sm flex-1 md:flex-none text-center truncate">
                {invitationCode}
              </div>
              <button
                onClick={copyCodeToClipboard}
                className="p-2 bg-violet-600 hover:bg-violet-700 text-white rounded-lg transition-colors shrink-0"
                title="Copiar código"
              >
                {copySuccess ? <Check size={20} /> : <Copy size={20} />}
              </button>
            </div>
          </div>

          <form onSubmit={sendInvitationByCode} className="space-y-3">
            <label className="text-white font-semibold text-sm">O ingresa un código para invitar:</label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={invitationInput}
                onChange={(e) => {
                  setInvitationInput(e.target.value);
                  setInvitationError('');
                }}
                placeholder="Ej: 85C65945B2ED3A9B"
                className="w-full sm:flex-1 px-4 py-3 bg-slate-900/50 border border-slate-700 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:border-violet-500 transition-colors uppercase"
              />
              <button
                type="submit"
                disabled={inviteLoading}
                className="w-full sm:w-auto px-6 py-3 bg-violet-600 hover:bg-violet-700 text-white rounded-lg font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
              >
                <Plus size={18} />
                Invitar
              </button>
            </div>
            {invitationError && (
              <p className="text-red-400 text-sm">{invitationError}</p>
            )}
          </form>
        </motion.div>
      )}

      {/* Tab Content */}
      <div>
        {/* Explore Tab */}
        {activeTab === 'explore' && (
          <div className="space-y-6">
            <div className="relative">
              <input
                type="text"
                placeholder="Buscar usuarios para invitar..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  searchUsers(e.target.value);
                }}
                className="w-full px-4 py-3 bg-slate-900/50 border border-slate-700 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:border-violet-500 transition-colors"
              />
            </div>

            {users.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
              >
                {users.map((user) => (
                  <div
                    key={user.id}
                    className="group relative bg-slate-900 border border-slate-700 rounded-xl overflow-hidden hover:border-violet-500/50 transition-all cursor-pointer shadow-lg hover:shadow-violet-500/10"
                    onClick={() => navigate(`/user/${user.username}`)}
                  >
                    {/* Background Header */}
                    <div className="h-24 bg-slate-800 relative overflow-hidden">
                        {user.backgroundImage ? (
                            <>
                            <div 
                                className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-105"
                                style={{ backgroundImage: `url(${user.backgroundImage})` }}
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/20 to-transparent opacity-90" />
                            </>
                        ) : (
                            <div className="absolute inset-0 bg-gradient-to-r from-violet-900/30 to-fuchsia-900/30" />
                        )}
                    </div>

                    <div className="px-4 pb-4 relative">
                        <div className="flex justify-between items-start -mt-10 mb-3">
                             <div className="relative">
                                <div className="w-20 h-20 rounded-full border-4 border-slate-900 bg-slate-800 overflow-hidden shadow-lg">
                                    {user.profileImage ? (
                                        <img src={user.profileImage} alt={user.username} className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-violet-500 to-pink-500 text-white font-bold text-2xl">
                                            {user.firstName?.charAt(0).toUpperCase() || 'U'}
                                        </div>
                                    )}
                                </div>
                             </div>
                             <button
                                onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    sendInvite(user.id);
                                }}
                                disabled={inviteLoading}
                                className="mt-11 py-1.5 px-3 bg-violet-600 hover:bg-violet-700 text-white rounded-lg text-sm font-medium flex items-center gap-1.5 transition-colors shadow-lg shadow-violet-600/20 disabled:opacity-50"
                            >
                                <Plus size={16} />
                                Invitar
                            </button>
                        </div>
                        
                        <div>
                            <h3 className="text-white font-bold text-lg truncate pr-2">
                                {user.firstName} {user.lastName}
                            </h3>
                            <p className="text-violet-400 text-sm font-medium mb-1">@{user.username}</p>
                            <p className="text-xs text-slate-400 truncate">{user.email}</p>
                        </div>
                    </div>
                  </div>
                ))}
              </motion.div>
            )}

            {searchQuery && users.length === 0 && (
              <div className="text-center py-12">
                <p className="text-slate-400">No se encontraron usuarios</p>
              </div>
            )}
          </div>
        )}

        {/* Matches Tab */}
        {activeTab === 'matches' && (
          <div className="space-y-6">
            {!selectedMatch ? (
              <>
                {/* Solicitudes Pendientes */}
                {pendingMatches.length > 0 && (
                  <div>
                    <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                      <MessageCircle size={24} className="text-yellow-400" />
                      Solicitudes Pendientes
                    </h2>
                    <motion.div
                      layout
                      className="grid grid-cols-1 md:grid-cols-2 gap-4"
                    >
                      {pendingMatches.map((match) => {
                        // Determinar quién es el que envió la solicitud
                        const sender = match.user1Id !== currentUser?.id ? match.user1 : match.user2;
                        
                        return (
                          <motion.div
                            key={match.id}
                            layout
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="p-4 bg-gradient-to-br from-yellow-900/20 to-yellow-800/20 border border-yellow-600/30 rounded-lg hover:border-yellow-500/50 transition-all"
                          >
                            <div className="flex items-center justify-between mb-4">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-yellow-500 to-orange-500 flex items-center justify-center text-white font-bold">
                                  {sender?.firstName?.charAt(0).toUpperCase() || sender?.username?.charAt(0).toUpperCase() || 'U'}
                                </div>
                                <div>
                                  <span className="text-white font-semibold">
                                    {sender?.firstName && sender?.lastName 
                                      ? `${sender.firstName} ${sender.lastName}`
                                      : `@${sender?.username}`
                                    }
                                  </span>
                                  <p className="text-xs text-yellow-400">Solicitud de match</p>
                                </div>
                              </div>
                            </div>
                            <div className="flex gap-2">
                              <button
                                onClick={() => acceptMatch(match.id)}
                                className="flex-1 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2"
                              >
                                <Check size={16} />
                                Aceptar
                              </button>
                              <button
                                onClick={() => rejectMatch(match.id)}
                                className="flex-1 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2"
                              >
                                <X size={16} />
                                Rechazar
                              </button>
                            </div>
                          </motion.div>
                        );
                      })}
                    </motion.div>
                  </div>
                )}

                {/* Matches Aceptados */}
                {matches.filter(m => m.status?.toUpperCase() === 'ACCEPTED').length > 0 && (
                  <div>
                    <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                      <Heart size={24} className="text-green-400 fill-green-400" />
                      Mis Matches
                    </h2>
                    <motion.div
                      layout
                      className="grid grid-cols-1 md:grid-cols-2 gap-4"
                    >
                      {matches.filter(m => m.status?.toUpperCase() === 'ACCEPTED').map((match) => {
                        const partner = match.user1Id !== currentUser?.id ? match.user1 : match.user2;
                        return (
                          <motion.div
                            key={match.id}
                            layout
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="p-4 bg-gradient-to-br from-slate-900/50 to-slate-800/50 border border-slate-700 rounded-lg hover:border-green-500/50 transition-all cursor-pointer"
                            onClick={() => {
                              setSelectedMatch(match);
                              setViewMode('dashboard');
                              loadCommonMovies(match.id);
                              loadWatchedMovies(match.id);
                            }}
                          >
                            <div className="flex items-center justify-between mb-4">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full border-2 border-green-500/70 bg-slate-900 overflow-hidden flex items-center justify-center text-white font-bold">
                                  {partner?.profileImage ? (
                                    <img src={partner.profileImage} alt={partner.username || 'Match'} className="w-full h-full object-cover" />
                                  ) : (
                                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-green-500 to-emerald-500">
                                      {(partner?.firstName?.charAt(0) || partner?.username?.charAt(0) || 'U').toUpperCase()}
                                    </div>
                                  )}
                                </div>
                                <span className="text-white font-semibold">
                                  {partner?.firstName && partner?.lastName 
                                    ? `${partner.firstName} ${partner.lastName}`
                                    : `@${partner?.username}`
                                  }
                                </span>
                              </div>
                              <span className="text-xs px-3 py-1 rounded-full font-semibold bg-green-500/20 text-green-400">
                                ✅ Aceptado
                              </span>
                            </div>
                            <button className="w-full py-2 bg-green-600/20 border border-green-500/30 text-green-400 rounded-lg text-sm font-medium hover:bg-green-600/30 transition-colors">
                              Ver películas en común →
                            </button>
                          </motion.div>
                        );
                      })}
                    </motion.div>
                  </div>
                )}

                {matches.length === 0 && (
                  <div className="text-center py-16">
                    <Heart size={48} className="mx-auto text-slate-600 mb-4" />
                    <p className="text-slate-400 mb-4">No tienes matches aún</p>
                    <button
                      onClick={() => setActiveTab('explore')}
                      className="px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white rounded-lg transition-colors"
                    >
                      Usar código de invitación
                    </button>
                  </div>
                )}
              </>
            ) : (
              /* Match Detail with Dashboard or Movies */
              <motion.div layout className="space-y-6">
                <button
                  onClick={() => {
                    if (viewMode === 'movie') {
                        setViewMode('dashboard');
                    } else {
                        setSelectedMatch(null);
                        setCurrentMovieIndex(0);
                    }
                  }}
                  className="text-slate-400 hover:text-white transition-colors flex items-center gap-2"
                >
                  ← Volver
                </button>

                {commonMovies.length > 0 ? (
                  <>
                  {viewMode === 'dashboard' ? (
                     /* Dashboard View */
                    <div className="space-y-8">
                      <motion.div
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className="relative border border-slate-700 rounded-xl overflow-hidden bg-slate-950/80"
                      >
                          <div 
                              className="absolute inset-0 bg-cover bg-center opacity-30 transition-all duration-500"
                              style={{ 
                                  backgroundImage: `url(${selectedMatch.backgroundImage || 'https://images.unsplash.com/photo-1517602302552-471fe67acf66?q=80&w=2070&auto=format&fit=crop'})` 
                              }} 
                          />
                          <div className="absolute top-4 right-4 z-10">
                              <label className="p-2 bg-slate-900/50 hover:bg-slate-900 text-white rounded-full cursor-pointer transition-colors backdrop-blur-sm border border-white/10 block" title="Cambiar fondo">
                                  <Camera size={20} />
                                  <input 
                                      type="file" 
                                      accept="image/*" 
                                      className="hidden" 
                                      onChange={handleBackgroundUpload}
                                  />
                              </label>
                          </div>
                          <div className="relative p-8 text-center">
                              <div className="flex justify-center items-center gap-8 mb-8">
                                  <div className="flex flex-col items-center gap-2">
                                      <div className="w-20 h-20 rounded-full border-4 border-slate-900 bg-slate-800 overflow-hidden shadow-lg shadow-violet-500/30">
                                          {currentUser?.profileImage ? (
                                              <img src={currentUser.profileImage} alt={currentUser.username || 'Tú'} className="w-full h-full object-cover" />
                                          ) : (
                                              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-violet-500 to-fuchsia-500 text-white text-2xl font-bold">
                                                  {(currentUser?.firstName?.charAt(0) || currentUser?.username?.charAt(0) || 'Y').toUpperCase()}
                                              </div>
                                          )}
                                      </div>
                                      <p className="text-white font-medium">Tú</p>
                                  </div>
                                  
                                  <Heart className="w-12 h-12 text-rose-500 fill-rose-500 animate-pulse" />

                                  <div className="flex flex-col items-center gap-2">
                                      <div className="w-20 h-20 rounded-full border-4 border-slate-900 bg-slate-800 overflow-hidden shadow-lg shadow-emerald-500/30">
                                          {(() => {
                                              const partner = selectedMatch.user1Id !== currentUser?.id ? selectedMatch.user1 : selectedMatch.user2;
                                              if (partner?.profileImage) {
                                                  return (
                                                      <img src={partner.profileImage} alt={partner.username || 'Match'} className="w-full h-full object-cover" />
                                                  );
                                              }
                                              const initial = (partner?.firstName?.charAt(0) || partner?.username?.charAt(0) || 'P').toUpperCase();
                                              return (
                                                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-emerald-500 to-teal-500 text-white text-2xl font-bold">
                                                      {initial}
                                                  </div>
                                              );
                                          })()}
                                      </div>
                                      <p className="text-white font-medium">
                                      {(() => {
                                          const partner = selectedMatch.user1Id !== currentUser?.id ? selectedMatch.user1 : selectedMatch.user2;
                                          return partner?.firstName && partner?.lastName
                                              ? `${partner.firstName} ${partner.lastName}`
                                              : partner?.username || 'Pareja';
                                      })()}
                                      </p>
                                  </div>
                              </div>

                              <div className="flex justify-center mb-6">
                                <button
                                  onClick={() => setViewMode('chat')}
                                  className="flex items-center gap-2 px-6 py-2 bg-slate-800/80 hover:bg-slate-700 text-white rounded-full transition-colors border border-slate-600 backdrop-blur-sm group"
                                >
                                  <MessageCircle size={20} className="text-violet-400 group-hover:text-violet-300 transition-colors" />
                                  Chat Temporal
                                </button>
                              </div>

                              <h3 className="text-2xl font-bold text-white mb-2">Colección Combinada</h3>
                              <p className="text-slate-200 mb-8 max-w-md mx-auto">
                                  ¡Tienen {commonMovies.length} películas para elegir! Explora el catálogo o deja que el destino decida.
                              </p>

                              <button
                                  onClick={pickRandomMovie}
                                  className="group relative inline-flex items-center justify-center px-8 py-4 font-bold text-white transition-all duration-200 bg-gradient-to-r from-violet-600 to-fuchsia-600 font-lg rounded-full hover:scale-105 hover:shadow-xl hover:shadow-violet-500/30 focus:outline-none ring-offset-2 focus:ring-2 ring-violet-400"
                              >
                                  <Play className="mr-2 -ml-1 w-6 h-6 fill-current" />
                                  Elegir al azar
                                  <div className="absolute inset-0 rounded-full ring-2 ring-white/20 group-hover:ring-white/40 transition-all" />
                              </button>
                          </div>
                      </motion.div>

                      {/* Catalog Grid */}
                      <div>
                        <h4 className="text-xl font-semibold text-white mb-6 pl-2 border-l-4 border-violet-500">Catálogo de Películas</h4>
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                          {commonMovies.map((movie) => (
                            <motion.div
                              key={movie.id}
                              whileHover={{ scale: 1.05 }}
                              className="relative group bg-slate-900 rounded-lg overflow-hidden shadow-lg cursor-pointer"
                            >
                              <div className="aspect-[2/3] relative">
                                {(movie.posterPath || movie.poster_path) ? (
                                  <img
                                    src={`https://image.tmdb.org/t/p/w500${movie.posterPath || movie.poster_path}`}
                                    alt={movie.title}
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <div className="w-full h-full bg-slate-800 flex items-center justify-center text-4xl">
                                    🎬
                                  </div>
                                )}
                                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center p-4">
                                  <p className="text-white text-center font-medium text-sm line-clamp-3">
                                    {movie.title}
                                  </p>
                                </div>
                              </div>
                            </motion.div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : viewMode === 'chat' ? (
                    /* Chat View */
                    <Chat 
                      matchId={selectedMatch.id} 
                      partner={(selectedMatch.user1Id !== currentUser?.id ? selectedMatch.user1 : selectedMatch.user2) as any} 
                    />
                  ) : (
                    /* Movie Card View */
                    <div className="space-y-6">
                    {/* Movie Card */}
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={currentMovieIndex}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 border border-slate-700 rounded-xl overflow-hidden p-6"
                      >
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                          {/* Poster */}
                          <div className="md:col-span-1">
                            <div className="relative rounded-lg overflow-hidden shadow-xl">
                              {(currentMovie.posterPath || currentMovie.poster_path) ? (
                                <img
                                  src={`https://image.tmdb.org/t/p/w500${currentMovie.posterPath || currentMovie.poster_path}`}
                                  alt={currentMovie.title}
                                  className="w-full h-auto"
                                />
                              ) : (
                                <div className="w-full aspect-[2/3] bg-slate-800 flex items-center justify-center text-4xl">
                                  🎬
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Details */}
                          <div className="md:col-span-2 space-y-4">
                            <div>
                              <h3 className="text-3xl font-bold text-white mb-2">
                                {currentMovie.title}
                              </h3>
                              <div className="flex items-center gap-4 mb-4">
                                <span className="text-yellow-400 font-semibold">
                                  ⭐ {(currentMovie.voteAverage || currentMovie.vote_average || 0).toFixed(1)}/10
                                </span>
                                <span className="text-slate-400">
                                  {currentMovie.releaseDate || currentMovie.release_date ? 
                                    new Date(currentMovie.releaseDate || currentMovie.release_date || new Date()).getFullYear() 
                                    : 'N/A'}
                                </span>
                              </div>
                            </div>

                            <div>
                              <h4 className="text-lg font-semibold text-white mb-2">Sinopsis</h4>
                              <p className="text-slate-300 leading-relaxed">
                                {(currentMovie.overview || currentMovie.description) || 'Sin descripción disponible'}
                              </p>
                            </div>

                            {/* Action Buttons */}
                            <div className="pt-6 flex flex-col gap-3">
                              <button
                                onClick={markAsWatched}
                                className="w-full py-4 bg-green-600 hover:bg-green-700 text-white rounded-lg font-bold text-lg flex items-center justify-center gap-2 transition-colors shadow-lg shadow-green-900/20"
                              >
                                <Eye size={24} />
                                Marcar como vista
                              </button>
                              
                              <div className="flex gap-3 mt-2">
                                <button
                                  onClick={tryNextMovie}
                                  className="flex-1 py-3 bg-slate-700 hover:bg-slate-600 text-white rounded-lg font-medium flex items-center justify-center gap-2 transition-colors"
                                >
                                  <Shuffle size={18} />
                                  Probar otra
                                </button>
                                <button
                                  onClick={() => setViewMode('dashboard')}
                                  className="flex-1 py-3 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded-lg font-medium transition-colors"
                                >
                                  Decidir luego
                                </button>
                              </div>
                            </div>

                            <p className="text-sm text-slate-500 text-center mt-4">
                              Película sugerida de tu colección compartida
                            </p>
                          </div>
                        </div>
                      </motion.div>
                    </AnimatePresence>
                  </div>
                  )}
                  </>
                ) : (
                  <div className="text-center py-16">
                    <p className="text-slate-400">No hay películas en común</p>
                  </div>
                )}
              </motion.div>
            )}
          </div>
        )}

        {/* Watched Tab */}
        {(activeTab as string) === 'watched' && (
          <div>
            {watchedMovies.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {watchedMovies.map((watched) => (
                  <motion.div
                    key={watched.id}
                    layout
                    className="relative group bg-slate-900 rounded-lg overflow-hidden shadow-lg border border-slate-800 hover:border-green-500/50 transition-all"
                  >
                    <div className="aspect-[2/3] bg-slate-800 relative">
                      {(watched.movie?.posterPath || watched.movie?.poster_path) ? (
                        <img
                          src={`https://image.tmdb.org/t/p/w500${watched.movie.posterPath || watched.movie.poster_path}`}
                          alt={watched.movie?.title}
                          className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-opacity"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <span className="text-4xl">✅</span>
                        </div>
                      )}
                      <div className="absolute top-2 right-2 bg-green-500 rounded-full p-1">
                        <Check size={12} className="text-white" />
                      </div>
                    </div>
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2">
                      <div className="text-center">
                        <p className="text-white font-semibold text-sm px-2">{watched.movie?.title || 'Película'}</p>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          openNotesModal(watched.movie);
                        }}
                        className="p-2 bg-white/20 hover:bg-white/40 rounded-full text-white transition-colors"
                        title="Ver/Agregar notas"
                      >
                        <StickyNote size={20} />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="text-center py-16">
                <Eye size={48} className="mx-auto text-slate-600 mb-4" />
                <p className="text-slate-400">Aún no has visto películas con matches</p>
              </div>
            )}
          </div>
        )}

        {/* Friends Tab */}
        {activeTab === 'friends' && (
          <div className="space-y-6">
            {!selectedFriend ? (
              <>
                <div className="space-y-4 mb-8">
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Buscar usuarios para agregar..."
                      value={friendSearchQuery}
                      onChange={(e) => searchFriends(e.target.value)}
                      className="w-full px-4 py-3 bg-slate-900/50 border border-slate-700 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:border-violet-500 transition-colors"
                    />
                    {friendSearchQuery && (
                      <button 
                        onClick={() => searchFriends('')}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                      >
                        <X size={16} />
                      </button>
                    )}
                  </div>

                  {/* Resultados de búsqueda */}
                  <AnimatePresence>
                    {friendSearchResults.length > 0 && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="bg-slate-900 border border-slate-700 rounded-lg shadow-xl max-h-[60vh] overflow-y-auto"
                      >
                        {friendSearchResults.map((user) => {
                          const isFriend = friends.some(f => f.partner?.id === user.id);
                          const isSelf = user.id === currentUser?.id;
                          
                          if (isSelf) return null;

                          return (
                            <div key={user.id} className="p-4 border-b border-slate-800 last:border-0 hover:bg-slate-800/50 transition-colors flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                <div className="w-12 h-12 rounded-full overflow-hidden bg-slate-700 flex items-center justify-center text-white border border-slate-600">
                                  {user.profileImage ? (
                                    <img src={user.profileImage} alt={user.username} className="w-full h-full object-cover" />
                                  ) : (
                                    <span className="text-lg font-bold">
                                      {(user.firstName?.charAt(0) || user.username?.charAt(0) || 'U').toUpperCase()}
                                    </span>
                                  )}
                                </div>
                                <div>
                                  <h4 className="text-white font-semibold">
                                    {user.firstName} {user.lastName}
                                  </h4>
                                  <p className="text-slate-400 text-sm">@{user.username}</p>
                                </div>
                              </div>
                              
                              {isFriend ? (
                                <span className="px-4 py-2 text-green-400 bg-green-500/10 rounded-lg text-sm font-medium flex items-center gap-2">
                                  <Check size={16} />
                                  Amigos
                                </span>
                              ) : (
                                (() => {
                                  const isPending = outgoingFriendRequests.includes(user.username);
                                  if (isPending) {
                                    return (
                                      <span className="px-4 py-2 text-yellow-300 bg-yellow-500/10 rounded-lg text-sm font-medium">
                                        Solicitud enviada
                                      </span>
                                    );
                                  }
                                  return (
                                    <button
                                      onClick={() => sendFriendRequest(user.username)}
                                      className="px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white rounded-lg text-sm font-medium flex items-center gap-2 transition-colors"
                                    >
                                      <Plus size={16} />
                                      Agregar
                                    </button>
                                  );
                                })()
                              )}
                            </div>
                          );
                        })}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Solicitudes de amistad */}
                <div>
                  <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                    <Users size={24} className="text-yellow-400" />
                    Solicitudes de amistad
                  </h2>
                  {friendRequests.length > 0 ? (
                    <div className="space-y-3">
                      {friendRequests.map((req) => (
                        <div key={req.id} className="flex items-center justify-between bg-slate-900/50 border border-slate-700 rounded-lg p-3">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full overflow-hidden bg-slate-700 flex items-center justify-center text-white">
                              {req.requester?.profileImage ? (
                                <img src={req.requester.profileImage} alt={req.requester.username} className="w-full h-full object-cover" />
                              ) : (
                                (req.requester?.firstName?.charAt(0) || req.requester?.username?.charAt(0) || 'U').toUpperCase()
                              )}
                            </div>
                            <div>
                              <p className="text-white font-semibold">{req.requester?.firstName || `@${req.requester?.username}`}</p>
                              <p className="text-slate-400 text-sm">@{req.requester?.username}</p>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <button
                              onClick={() => acceptFriendRequest(req.id)}
                              className="px-3 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm"
                            >
                              Aceptar
                            </button>
                            <button
                              onClick={() => rejectFriendRequest(req.id)}
                              className="px-3 py-2 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded-lg text-sm"
                            >
                              Rechazar
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-slate-400">No tienes solicitudes pendientes.</p>
                  )}
                </div>

                {/* Lista de amigos */}
                <div>
                  <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                    <Users size={24} className="text-green-400" />
                    Mis Amigos
                  </h2>
                  {friends.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {friends.map((f) => (
                        <div key={f.id} className="p-4 bg-slate-900/50 border border-slate-700 rounded-lg flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full overflow-hidden bg-slate-700 flex items-center justify-center text-white">
                              {f.partner?.profileImage ? (
                                <img src={f.partner.profileImage} alt={f.partner.username} className="w-full h-full object-cover" />
                              ) : (
                                (f.partner?.firstName?.charAt(0) || f.partner?.username?.charAt(0) || 'U').toUpperCase()
                              )}
                            </div>
                            <div>
                              <p className="text-white font-semibold">{f.partner?.firstName || `@${f.partner?.username}`}</p>
                              <p className="text-slate-400 text-sm">@{f.partner?.username}</p>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <button
                              onClick={() => setSelectedFriend(f)}
                              className="px-3 py-2 bg-violet-600 hover:bg-violet-700 text-white rounded-lg text-sm flex items-center gap-2"
                            >
                              <MessageCircle size={16} />
                              Chat
                            </button>
                            <button
                              onClick={() => removeFriendship(f.id)}
                              className="px-3 py-2 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded-lg text-sm"
                            >
                              Eliminar
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-slate-400">Aún no tienes amigos.</p>
                  )}
                </div>
              </>
            ) : (
              <div className="space-y-4">
                <button
                  onClick={() => setSelectedFriend(null)}
                  className="text-slate-400 hover:text-white transition-colors"
                >
                  ← Volver
                </button>
                <Chat
                  friendId={selectedFriend.id}
                  partner={selectedFriend.partner}
                />
              </div>
            )}
          </div>
        )}
      </div>
      {/* Notes Modal */}
      <AnimatePresence>
        {showNotesModal && selectedMovieForNotes && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4"
            onClick={() => setShowNotesModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-slate-900 rounded-xl max-w-lg w-full overflow-hidden shadow-2xl border border-slate-800"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6 border-b border-slate-800 flex justify-between items-center">
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                  <StickyNote className="text-purple-500" />
                  Notas: {selectedMovieForNotes.title}
                </h3>
                <button
                  onClick={() => setShowNotesModal(false)}
                  className="text-slate-400 hover:text-white transition-colors"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="p-6 max-h-[60vh] overflow-y-auto space-y-4">
                {loadingNotes ? (
                  <div className="flex justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500"></div>
                  </div>
                ) : notes.length > 0 ? (
                  notes.map((note) => (
                    <div key={note.id} className="bg-slate-800 p-4 rounded-lg relative group">
                      <p className="text-slate-200 whitespace-pre-wrap">{note.note}</p>
                      <div className="flex justify-between items-center mt-3 text-xs text-slate-500">
                        <span>{new Date(note.createdAt).toLocaleDateString()}</span>
                        <button
                          onClick={() => handleDeleteNote(note.id)}
                          className="opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-300 transition-all"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-slate-500">
                    <p>No hay notas para esta película.</p>
                    <p className="text-sm">¡Sé el primero en agregar una!</p>
                  </div>
                )}
              </div>

              <div className="p-6 bg-slate-900 border-t border-slate-800">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                    placeholder="Escribe una nota..."
                    className="flex-1 bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-purple-500"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleAddNote();
                    }}
                  />
                  <button
                    onClick={handleAddNote}
                    disabled={!newNote.trim()}
                    className="bg-purple-600 hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg transition-colors"
                  >
                    <Plus size={24} />
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
