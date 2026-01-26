import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { motion } from 'framer-motion';
import { Mail, Lock, User, AlertCircle, ArrowRight } from 'lucide-react';
import { Input } from './ui/Input';
import { Button } from './ui/Button';

export default function Register() {
  const navigate = useNavigate();
  const register = useAuthStore((state) => state.register);
  const isLoading = useAuthStore((state) => state.isLoading);
  const error = useAuthStore((state) => state.error);

  const [formData, setFormData] = useState({
    username: '',
    email: '',
    firstName: '',
    lastName: '',
    password: '',
    confirmPassword: '',
    invitationCode: '',
  });

  const [validationError, setValidationError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setValidationError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      setValidationError('Las contraseñas no coinciden');
      return;
    }

    if (formData.password.length < 6) {
      setValidationError('La contraseña debe tener al menos 6 caracteres');
      return;
    }

    try {
      await register(formData.username, formData.email, formData.firstName, formData.lastName, formData.password, formData.invitationCode || undefined);
      navigate('/');
    } catch (error: any) {
        // Error handled
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 relative overflow-hidden bg-[#0f172a]">
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-violet-600/10 rounded-full blur-[100px]" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-fuchsia-600/10 rounded-full blur-[100px]" />
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-2xl z-10"
      >
        <div className="glass rounded-3xl p-8 md:p-10 shadow-2xl border border-white/10">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-white mb-2">Crear Cuenta</h1>
            <p className="text-slate-400">Únete a la comunidad de amantes del cine</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {(error || validationError) && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-xl flex items-center gap-2 text-sm"
              >
                <AlertCircle size={16} />
                {error || validationError}
              </motion.div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <Input
                label="Usuario"
                name="username"
                value={formData.username}
                onChange={handleChange}
                icon={<User size={18} />}
                placeholder="usuario123"
                required
                />
                <Input
                label="Email"
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                icon={<Mail size={18} />}
                placeholder="hola@ejemplo.com"
                required
                />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <Input
                label="Nombre"
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                placeholder="Juan"
                required
              />
              <Input
                label="Apellido"
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                placeholder="Pérez"
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <Input
                label="Contraseña"
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                icon={<Lock size={18} />}
                placeholder="••••••••"
                required
                />
                <Input
                label="Confirmar"
                type="password"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                icon={<Lock size={18} />}
                placeholder="••••••••"
                required
                />
            </div>

            <Input
              label="Código de Invitación (Opcional)"
              name="invitationCode"
              value={formData.invitationCode}
              onChange={handleChange}
              placeholder="Ingresa el código de un amigo para matchear automáticamente"
            />

            <div className="pt-4">
                <Button 
                type="submit" 
                className="w-full" 
                size="lg"
                isLoading={isLoading}
                >
                {!isLoading && <ArrowRight size={20} className="mr-2" />}
                Registrarse
                </Button>
            </div>
          </form>

          <div className="mt-8 text-center">
            <p className="text-slate-400 text-sm">
              ¿Ya tienes una cuenta?{' '}
              <Link to="/login" className="text-violet-400 font-semibold hover:text-violet-300 transition-colors">
                Inicia Sesión
              </Link>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
