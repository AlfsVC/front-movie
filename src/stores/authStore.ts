import { create } from 'zustand';
import { authService } from '../services/api';

interface User {
  id: string;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  profileImage?: string;
  backgroundImage?: string;
  bio?: string;
}

interface AuthStore {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isInitializing: boolean;
  error: string | null;
  register: (username: string, email: string, firstName: string, lastName: string, password: string, invitationCode?: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  checkAuth: () => Promise<void>;
  initializeAuth: () => Promise<void>;
  updateUser: (userData: Partial<User>) => void;
}

export const useAuthStore = create<AuthStore>((set, get) => ({
  user: null,
  token: null,
  isLoading: false,
  isInitializing: true,
  error: null,

  updateUser: (userData) => {
    const currentUser = get().user;
    if (currentUser) {
      const updatedUser = { ...currentUser, ...userData };
      localStorage.setItem('user', JSON.stringify(updatedUser));
      set({ user: updatedUser });
    }
  },

  register: async (username, email, firstName, lastName, password, invitationCode) => {
    set({ isLoading: true, error: null });
    try {
      const response = await authService.register(username, email, firstName, lastName, password, invitationCode);
      const { token, user } = response.data;
      
      const userData = {
        id: user.id || '',
        username: user.username || username || '',
        email: user.email || email || '',
        firstName: user.firstName || firstName || '',
        lastName: user.lastName || lastName || '',
        profileImage: user.profileImage || '',
        backgroundImage: user.backgroundImage || '',
        bio: user.bio || '',
      };
      
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(userData));
      set({ token, user: userData, isLoading: false });
    } catch (error: any) {
      set({ 
        error: error.response?.data?.error || 'Error en el registro',
        isLoading: false 
      });
      throw error;
    }
  },

  login: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      const response = await authService.login(email, password);
      const { token, user } = response.data;
      
      const userData = {
        id: user.id || '',
        username: user.username || '',
        email: user.email || email || '',
        firstName: user.firstName || user.first_name || '',
        lastName: user.lastName || user.last_name || '',
        profileImage: user.profileImage || '',
        backgroundImage: user.backgroundImage || '',
        bio: user.bio || '',
      };
      
      console.log('Login successful, saving user:', userData);
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(userData));
      set({ token, user: userData, isLoading: false });
    } catch (error: any) {
      set({ 
        error: error.response?.data?.error || 'Error en el inicio de sesión',
        isLoading: false 
      });
      throw error;
    }
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    set({ user: null, token: null });
  },

  checkAuth: async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      localStorage.removeItem('user');
      set({ user: null, token: null });
      return;
    }

    try {
      const response = await authService.getMe();
      const userData = response.data;
      
      // Asegurar que el user tiene todos los campos necesarios
      const user = {
        id: userData.id || '',
        username: userData.username || '',
        email: userData.email || '',
        firstName: userData.firstName || userData.first_name || '',
        lastName: userData.lastName || userData.last_name || '',
        profileImage: userData.profileImage || '',
        backgroundImage: userData.backgroundImage || '',
        bio: userData.bio || '',
      };
      
      console.log('User data from server:', user);
      localStorage.setItem('user', JSON.stringify(user));
      set({ user, token });
    } catch (error) {
      console.error('Error verificando autenticación:', error);
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      set({ user: null, token: null });
    }
  },

  initializeAuth: async () => {
    const token = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');
    
    console.log('Initializing auth. Token:', !!token, 'SavedUser:', savedUser);
    
    if (!token) {
      set({ user: null, token: null, isInitializing: false });
      return;
    }

    // Restaurar user desde localStorage temporalmente
    let user = null;
    if (savedUser) {
      try {
        user = JSON.parse(savedUser);
        console.log('Restored user from localStorage:', user);
      } catch (e) {
        console.error('Error parsing saved user:', e);
        localStorage.removeItem('user');
      }
    }
    
    set({ token, user, isInitializing: true });
    
    // Verificar que el token siga siendo válido en el servidor
    await get().checkAuth();
    set({ isInitializing: false });
  },
}));
