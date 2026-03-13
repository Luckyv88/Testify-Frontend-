import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuthStore } from '../store/authStore';
import { authAPI } from '../services/api';

export const useAuth = () => {
  const { user, isAuthenticated, login, logout } = useAuthStore();
  const navigate = useNavigate();

  const signIn = useCallback(async (credentials) => {
    const res = await authAPI.login(credentials);
    login(res.data.data.user, res.data.data.accessToken);
    toast.success('Welcome back!');
    navigate('/dashboard');
  }, [login, navigate]);

  const signUp = useCallback(async (data) => {
    const res = await authAPI.register(data);
    login(res.data.data.user, res.data.data.accessToken);
    toast.success('Account created!');
    navigate('/dashboard');
  }, [login, navigate]);

  const signOut = useCallback(async () => {
    try { await authAPI.logout(); } catch (_) {}
    logout();
    navigate('/');
  }, [logout, navigate]);

  return { user, isAuthenticated, signIn, signUp, signOut };
};
