import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import Button from './ui/Button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from './ui/Card';
import Input from './ui/Input';
import Label from './ui/Label';

interface LoginProps {
  onSwitchToRegister: () => void;
  onBackToLanding: () => void;
  onNavigateToForgotPassword: () => void;
}

const ArrowLeftIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="m12 19-7-7 7-7"/>
        <path d="M19 12H5"/>
    </svg>
);


const Login: React.FC<LoginProps> = ({ onSwitchToRegister, onBackToLanding, onNavigateToForgotPassword }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      await login(email, password);
      // Success will be handled by the parent component re-rendering
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Gagal untuk masuk. Silakan coba lagi.';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-slate-50 dark:bg-slate-950 p-4">
      <Card className="w-full max-w-sm relative">
        <Button variant="ghost" size="icon" className="absolute top-4 left-4" onClick={onBackToLanding}>
          <ArrowLeftIcon className="h-4 w-4" />
          <span className="sr-only">Kembali</span>
        </Button>
        <CardHeader className="text-center pt-12">
          <CardTitle>Masuk Akun</CardTitle>
          <CardDescription>Masukkan detail Anda untuk mengakses dasbor.</CardDescription>
        </CardHeader>
        <form onSubmit={handleLogin}>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="nama@contoh.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isLoading}
              />
            </div>
            <div className="space-y-2">
               <div className="flex items-center justify-between">
                    <Label htmlFor="password">Password</Label>
                    <Button variant="link" type="button" className="p-0 h-auto text-sm" onClick={onNavigateToForgotPassword}>
                      Lupa Password?
                    </Button>
                </div>
              <Input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading}
              />
            </div>
            {error && <p className="text-sm text-red-500 dark:text-red-400">{error}</p>}
          </CardContent>
          <CardFooter className="flex flex-col items-stretch">
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? 'Memproses...' : 'Masuk'}
            </Button>
            <p className="mt-4 text-center text-sm text-slate-500 dark:text-slate-400">
              Belum punya akun?{' '}
              <Button variant="link" className="p-0 h-auto" onClick={onSwitchToRegister}>
                Daftar di sini
              </Button>
            </p>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
};

export default Login;
