import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { matchesService, usersService, favoritesService, watchedService, authService, notificationService } from '../services/api';
import { normalizeMovie } from '../utils/movieMapper';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, Heart, Eye, MessageCircle, Plus, X, Play, Check, Copy, Share2, Bell, BellRing } from 'lucide-react';

interface User {
  id: string;
  username: string;
  firstName: string;
  lastName: string;
  email: string;
}

interface Match {
  id: string;
  userId1: string;
  userId2: string;
  status: 'pending' | 'accepted' | 'rejected';
  createdAt: string;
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
  type: 'MATCH_REQUEST' | 'MATCH_ACCEPTED' | 'MOVIE_WATCHED';
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
  data?: any;
}

export default function Matches() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'explore' | 'matches' | 'watched'>('explore');
  const [matches, setMatches] = useState<Match[]>([]);
  const [commonMovies, setCommonMovies] = useState<Movie[]>([]);
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);
  const [currentMovieIndex, setCurrentMovieIndex] = useState(0);
  const [users, setUsers] = useState<User[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [watchedMovies, setWatchedMovies] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [inviteLoading, setInviteLoading] = useState(false);
  const [invitationCode, setInvitationCode] = useState<string>('');
  const [copySuccess, setCopySuccess] = useState(false);
  const [invitationInput, setInvitationInput] = useState<string>('');
  const [invitationError, setInvitationError] = useState<string>('');
  
  // Estados para notificaciones
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [newMatchAnimation, setNewMatchAnimation] = useState(false);

  useEffect(() => {
    loadMatches();
    loadInvitationCode();
    loadNotifications();
    
    if (activeTab === 'watched') {
      loadWatchedMovies();
    }
    
    // Polling de notificaciones y matches cada 3 segundos
    const interval = setInterval(() => {
      loadMatches();
      loadNotifications();
    }, 3000);
    
    return () => clearInterval(interval);
  }, [activeTab]);

  const loadNotifications = async () => {
    try {
      const res = await notificationService.getAll();
      const newNotifications = res.data || [];
      
      // Detectar nuevas notificaciones de match
      const hasNewMatchRequest = newNotifications.some(
        (n: Notification) => !n.read && n.type === 'MATCH_REQUEST' &&
        !notifications.find(old => old.id === n.id)
      );
      
      if (hasNewMatchRequest) {
        setNewMatchAnimation(true);
        setTimeout(() => setNewMatchAnimation(false), 2000);
        
        // Mostrar notificación del navegador si está permitido
        if (Notification.permission === 'granted') {
          new Notification('Nueva solicitud de match', {
            body: 'Tienes una nueva solicitud de match',
            icon: '/icon.png'
          });
        }
      }
      
      setNotifications(newNotifications);
      setUnreadCount(newNotifications.filter((n: Notification) => !n.read).length);
    } catch (err) {
      console.error('Error cargando notificaciones:', err);
    }
  };

  const markNotificationAsRead = async (notificationId: string) => {
    try {
      await notificationService.markAsRead(notificationId);
      await loadNotifications();
    } catch (err) {
      console.error('Error marcando notificación como leída:', err);
    }
  };

  const markAllAsRead = async () => {
    try {
      await notificationService.markAllAsRead();
      await loadNotifications();
    } catch (err) {
      console.error('Error marcando todas como leídas:', err);
    }
  };

  const loadInvitationCode = async () => {
    try {
      const res = await authService.getInvitationCode();
      setInvitationCode(res.data.invitationCode);
    } catch (err) {
      console.error('Error cargando código de invitación:', err);
    }
  };

  const copyCodeToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(invitationCode);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    } catch (err) {
      console.error('Error copiando código:', err);
    }
  };

  const sendInvitationByCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setInvitationError('');
    
    if (!invitationInput.trim()) {
      setInvitationError('Ingresa un código de invitación');
      return;
    }

    try {
      setInviteLoading(true);
      const validationRes = await authService.validateInvitationCode(invitationInput);
      const targetUser = validationRes.data.user;
      await matchesService.createWithUsername(targetUser.username);
      
      setInvitationInput('');
      setInvitationError('');
      await loadMatches();
      
      // Mostrar mensaje de éxito
      alert('¡Invitación enviada con éxito!');
    } catch (err: any) {
      setInvitationError(err.response?.data?.error || 'Código de invitación inválido');
    } finally {
      setInviteLoading(false);
    }
  };

  const loadMatches = async () => {
    try {
      setLoading(true);
      const res = await matchesService.getAll();
      setMatches(res.data || []);
    } catch (err) {
      console.error('Error cargando matches:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadCommonMovies = async (matchId: string) => {
    try {
      const res = await matchesService.getCommonMovies(matchId);
      const movies = res.data.map(normalizeMovie);
      setCommonMovies(movies);
      setCurrentMovieIndex(0);
    } catch (err) {
      console.error('Error cargando películas en común:', err);
    }
  };

  const loadWatchedMovies = async () => {
    try {
      const res = await watchedService.getAll();
      setWatchedMovies(res.data || []);
    } catch (err) {
      console.error('Error cargando películas vistas:', err);
    }
  };

  const searchUsers = async (query: string) => {
    if (!query.trim()) {
      setUsers([]);
      return;
    }
    try {
      const res = await usersService.search(query);
      setUsers(res.data || []);
    } catch (err) {
      console.error('Error buscando usuarios:', err);
    }
  };

  const sendInvite = async (targetUserId: string) => {
    try {
      setInviteLoading(true);
      await matchesService.create(targetUserId);
      setSearchQuery('');
      setUsers([]);
      await loadMatches();
      alert('¡Invitación enviada con éxito!');
    } catch (err) {
      console.error('Error enviando invitación:', err);
    } finally {
      setInviteLoading(false);
    }
  };

  const acceptMatch = async (matchId: string) => {
    try {
      await matchesService.accept(matchId);
      const match = matches.find(m => m.id === matchId);
      if (match) {
        setSelectedMatch(match);
        await loadCommonMovies(matchId);
      }
      await loadMatches();
      await loadNotifications();
    } catch (err) {
      console.error('Error aceptando match:', err);
    }
  };

  const rejectMatch = async (matchId: string) => {
    try {
      await matchesService.reject(matchId);
      setSelectedMatch(null);
      await loadMatches();
      await loadNotifications();
    } catch (err) {
      console.error('Error rechazando match:', err);
    }
  };

  const markAsWatched = async () => {
    if (!selectedMatch || !commonMovies[currentMovieIndex]) return;
    try {
      await watchedService.add(
        commonMovies[currentMovieIndex].id,
        selectedMatch.id
      );
      nextMovie();
      await loadWatchedMovies();
    } catch (err) {
      console.error('Error marcando como vista:', err);
    }
  };

  const nextMovie = () => {
    if (currentMovieIndex < commonMovies.length - 1) {
      setCurrentMovieIndex(currentMovieIndex + 1);
    }
  };

  const pendingMatches = matches.filter(m => m.status === 'pending');
  const currentMovie = commonMovies[currentMovieIndex];

  return (
    <div className="space-y-8">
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
            onClick={() => setShowNotifications(!showNotifications)}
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
                className="absolute right-0 mt-2 w-96 bg-slate-900 border border-slate-700 rounded-lg shadow-2xl z-50 max-h-[500px] overflow-hidden flex flex-col"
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
                        }}
                      >
                        <div className="flex items-start gap-3">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                            notification.type === 'MATCH_REQUEST' ? 'bg-yellow-500/20' :
                            notification.type === 'MATCH_ACCEPTED' ? 'bg-green-500/20' :
                            'bg-blue-500/20'
                          }`}>
                            {notification.type === 'MATCH_REQUEST' && <MessageCircle className="w-5 h-5 text-yellow-400" />}
                            {notification.type === 'MATCH_ACCEPTED' && <Heart className="w-5 h-5 text-green-400" />}
                            {notification.type === 'MOVIE_WATCHED' && <Eye className="w-5 h-5 text-blue-400" />}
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
      <div className="flex gap-2 border-b border-slate-700">
        {['explore', 'matches', 'watched'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab as any)}
            className={`px-4 py-3 font-medium transition-colors border-b-2 relative ${
              activeTab === tab
                ? 'text-white border-violet-500'
                : 'text-slate-400 border-transparent hover:text-white'
            }`}
          >
            {tab === 'explore' && '🔍 Explorar'}
            {tab === 'matches' && (
              <>
                💜 Mis Matches
                {pendingMatches.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
                    {pendingMatches.length}
                  </span>
                )}
              </>
            )}
            {tab === 'watched' && '✅ Vistas'}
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
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-white font-semibold mb-2 flex items-center gap-2">
                <Share2 size={20} />
                Comparte tu código de invitación
              </h3>
              <p className="text-slate-400 text-sm">Comparte tu código para que otros te inviten</p>
            </div>
            <div className="flex items-center gap-3">
              <div className="bg-slate-900/50 border border-slate-700 rounded-lg px-4 py-2 font-mono text-white font-bold text-sm">
                {invitationCode}
              </div>
              <button
                onClick={copyCodeToClipboard}
                className="p-2 bg-violet-600 hover:bg-violet-700 text-white rounded-lg transition-colors"
                title="Copiar código"
              >
                {copySuccess ? <Check size={20} /> : <Copy size={20} />}
              </button>
            </div>
          </div>

          <form onSubmit={sendInvitationByCode} className="space-y-3">
            <label className="text-white font-semibold text-sm">O ingresa un código para invitar:</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={invitationInput}
                onChange={(e) => {
                  setInvitationInput(e.target.value);
                  setInvitationError('');
                }}
                placeholder="Ej: 85C65945B2ED3A9B"
                className="flex-1 px-4 py-3 bg-slate-900/50 border border-slate-700 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:border-violet-500 transition-colors uppercase"
              />
              <button
                type="submit"
                disabled={inviteLoading}
                className="px-6 py-3 bg-violet-600 hover:bg-violet-700 text-white rounded-lg font-semibold flex items-center gap-2 transition-colors disabled:opacity-50"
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
                    className="p-4 bg-slate-900/50 border border-slate-700 rounded-lg hover:border-violet-500/50 transition-all"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-pink-500 flex items-center justify-center text-white font-bold">
                          {user.firstName?.charAt(0).toUpperCase() || 'U'}
                        </div>
                        <div>
                          <p className="text-white font-semibold">
                            {user.firstName} {user.lastName}
                          </p>
                          <p className="text-xs text-slate-400">@{user.username}</p>
                        </div>
                      </div>
                    </div>
                    <p className="text-sm text-slate-300 mb-4">{user.email}</p>
                    <button
                      onClick={() => sendInvite(user.id)}
                      disabled={inviteLoading}
                      className="w-full py-2 px-3 bg-violet-600 hover:bg-violet-700 text-white rounded-lg font-medium flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
                    >
                      <Plus size={16} />
                      Invitar
                    </button>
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
                      {pendingMatches.map((match) => (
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
                                {match.user1?.firstName?.charAt(0).toUpperCase() || 'U'}
                              </div>
                              <div>
                                <span className="text-white font-semibold">
                                  {match.user1?.firstName} {match.user1?.lastName}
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
                      ))}
                    </motion.div>
                  </div>
                )}

                {/* Matches Aceptados */}
                {matches.filter(m => m.status === 'accepted').length > 0 && (
                  <div>
                    <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                      <Heart size={24} className="text-green-400 fill-green-400" />
                      Mis Matches
                    </h2>
                    <motion.div
                      layout
                      className="grid grid-cols-1 md:grid-cols-2 gap-4"
                    >
                      {matches.filter(m => m.status === 'accepted').map((match) => (
                        <motion.div
                          key={match.id}
                          layout
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="p-4 bg-gradient-to-br from-slate-900/50 to-slate-800/50 border border-slate-700 rounded-lg hover:border-green-500/50 transition-all cursor-pointer"
                          onClick={() => {
                            setSelectedMatch(match);
                            loadCommonMovies(match.id);
                          }}
                        >
                          <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center text-white font-bold">
                                {match.user1?.firstName?.charAt(0).toUpperCase() || 'U'}
                              </div>
                              <span className="text-white font-semibold">
                                {match.user1?.firstName} {match.user1?.lastName}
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
                      ))}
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
              /* Match Detail with Movies */
              <motion.div layout className="space-y-6">
                <button
                  onClick={() => {
                    setSelectedMatch(null);
                    setCurrentMovieIndex(0);
                  }}
                  className="text-slate-400 hover:text-white transition-colors flex items-center gap-2"
                >
                  ← Volver
                </button>

                {commonMovies.length > 0 ? (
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
                                    new Date(currentMovie.releaseDate || currentMovie.release_date).getFullYear() 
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
                            <div className="pt-6 flex gap-3">
                              <button
                                onClick={markAsWatched}
                                className="flex-1 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg font-semibold flex items-center justify-center gap-2 transition-colors"
                              >
                                <Eye size={20} />
                                Marcar como vista
                              </button>
                              <button
                                onClick={nextMovie}
                                disabled={currentMovieIndex === commonMovies.length - 1}
                                className="flex-1 py-3 bg-violet-600 hover:bg-violet-700 text-white rounded-lg font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                              >
                                <Play size={20} />
                                Siguiente
                              </button>
                            </div>

                            <p className="text-sm text-slate-400 text-center">
                              Película {currentMovieIndex + 1} de {commonMovies.length}
                            </p>
                          </div>
                        </div>
                      </motion.div>
                    </AnimatePresence>
                  </div>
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
        {activeTab === 'watched' && (
          <div>
            {watchedMovies.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {watchedMovies.map((watched) => (
                  <motion.div
                    key={watched.id}
                    layout
                    className="relative group bg-slate-900 rounded-lg overflow-hidden shadow-lg border border-slate-800 hover:border-green-500/50 transition-all"
                  >
                    <div className="aspect-[2/3] bg-slate-800 flex items-center justify-center">
                      <span className="text-4xl">✅</span>
                    </div>
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <div className="text-center">
                        <p className="text-white font-semibold text-sm px-2">{watched.movie?.title || 'Película'}</p>
                      </div>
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
      </div>
    </div>
  );
}