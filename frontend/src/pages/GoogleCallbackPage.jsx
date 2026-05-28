import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function GoogleCallbackPage() {
  const [params] = useSearchParams();
  const { login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const token = params.get('token');
    const error = params.get('error');

    if (error || !token) {
      toast.error('Google sign-in failed. Please try again.');
      navigate('/login');
      return;
    }

    const user = {
      id: params.get('id'),
      name: params.get('name'),
      email: params.get('email'),
      role: params.get('role'),
      isGoogleAuth: true,
    };

    login(user, token);
    toast.success(`Welcome, ${user.name?.split(' ')[0]}! 🎉`);
    navigate(user.role === 'student' ? '/' : '/admin', { replace: true });
  }, []);

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-5">
      <div className="glass-card w-24 h-24 rounded-3xl flex items-center justify-center shadow-xl border border-white/60">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
      <div className="text-center">
        <p className="font-extrabold text-lg text-on-surface">Signing you in</p>
        <p className="text-secondary font-medium text-sm mt-1">Connecting with Google...</p>
      </div>
    </div>
  );
}
