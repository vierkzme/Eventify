
import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Role, Gender } from '../types';
import Button from './ui/Button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from './ui/Card';
import Input from './ui/Input';
import Label from './ui/Label';
import Select from './ui/Select';
import { AnimatePresence, motion } from 'framer-motion';

interface RegisterProps {
  onSwitchToLogin: () => void;
  onBackToLanding: () => void;
}

const ArrowLeftIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="m12 19-7-7 7-7"/>
        <path d="M19 12H5"/>
    </svg>
);

const Register: React.FC<RegisterProps> = ({ onSwitchToLogin, onBackToLanding }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<Role>(Role.CUSTOMER);
  
  // New fields
  const [age, setAge] = useState('');
  const [gender, setGender] = useState<Gender>(Gender.MALE);
  const [city, setCity] = useState('');
  const [province, setProvince] = useState('');
  const [country, setCountry] = useState('Indonesia');

  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { register } = useAuth();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (role === Role.CUSTOMER) {
        if (!age || Number(age) < 18) {
            setError('Anda harus berusia minimal 18 tahun untuk mendaftar sebagai pelanggan.');
            return;
        }
        if (!gender || !city || !province || !country) {
            setError('Harap lengkapi semua data tambahan untuk pelanggan.');
            return;
        }
    }
    
    setIsLoading(true);
    try {
      const customerData = role === Role.CUSTOMER ? {
          age: Number(age),
          gender,
          city,
          province,
          country
      } : {};

      await register(name, email, role, password, customerData);
      // Success will be handled by parent component re-render
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Gagal mendaftar. Silakan coba lagi.';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const customerFields = (
    <motion.div
      key="customer-fields"
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ duration: 0.4, ease: 'easeInOut' }}
      className="space-y-4 overflow-hidden"
    >
        <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
                <Label htmlFor="age">Usia</Label>
                <Input id="age" type="number" min="18" placeholder="Contoh: 25" required={role === Role.CUSTOMER} value={age} onChange={(e) => setAge(e.target.value)} disabled={isLoading} />
            </div>
            <div className="space-y-2">
                <Label htmlFor="gender">Jenis Kelamin</Label>
                <Select id="gender" required={role === Role.CUSTOMER} value={gender} onChange={(e) => setGender(e.target.value as Gender)} disabled={isLoading}>
                    {Object.values(Gender).map(g => <option key={g} value={g}>{g}</option>)}
                </Select>
            </div>
        </div>
        <div className="space-y-2">
            <Label htmlFor="city">Kota</Label>
            <Input id="city" required={role === Role.CUSTOMER} value={city} onChange={(e) => setCity(e.target.value)} disabled={isLoading} />
        </div>
        <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
                <Label htmlFor="province">Provinsi</Label>
                <Input id="province" required={role === Role.CUSTOMER} value={province} onChange={(e) => setProvince(e.target.value)} disabled={isLoading} />
            </div>
             <div className="space-y-2">
                <Label htmlFor="country">Negara</Label>
                <Input id="country" required={role === Role.CUSTOMER} value={country} onChange={(e) => setCountry(e.target.value)} disabled={isLoading} />
            </div>
        </div>
    </motion.div>
  );

  return (
    <div className="flex items-center justify-center min-h-screen bg-slate-50 dark:bg-slate-950 p-4">
      <Card className="w-full max-w-md relative">
        <Button variant="ghost" size="icon" className="absolute top-4 left-4" onClick={onBackToLanding}>
          <ArrowLeftIcon className="h-4 w-4" />
          <span className="sr-only">Kembali</span>
        </Button>
        <CardHeader className="text-center pt-12">
          <CardTitle>Buat Akun Baru</CardTitle>
          <CardDescription>Isi formulir di bawah ini untuk memulai.</CardDescription>
        </CardHeader>
        <form onSubmit={handleRegister}>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nama Lengkap</Label>
              <Input id="name" required value={name} onChange={(e) => setName(e.target.value)} disabled={isLoading} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" placeholder="nama@contoh.com" required value={email} onChange={(e) => setEmail(e.target.value)} disabled={isLoading} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} disabled={isLoading} />
            </div>
            <div className="space-y-2">
              <Label>Daftar sebagai:</Label>
              <div className="flex items-center justify-center space-x-4 pt-1">
                <div className="flex items-center space-x-2">
                  <input type="radio" id="customer" name="role" value={Role.CUSTOMER} checked={role === Role.CUSTOMER} onChange={() => setRole(Role.CUSTOMER)} className="text-slate-900 focus:ring-slate-900" />
                  <Label htmlFor="customer">Pelanggan</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <input type="radio" id="organizer" name="role" value={Role.ORGANIZER} checked={role === Role.ORGANIZER} onChange={() => setRole(Role.ORGANIZER)} className="text-slate-900 focus:ring-slate-900"/>
                  <Label htmlFor="organizer">Promotor</Label>
                </div>
              </div>
            </div>
             <AnimatePresence>
                {role === Role.CUSTOMER && customerFields}
            </AnimatePresence>
             {error && <p className="text-sm text-red-500 dark:text-red-400 text-center">{error}</p>}
          </CardContent>
          <CardFooter className="flex flex-col items-stretch">
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? 'Memproses...' : 'Daftar'}
            </Button>
            <p className="mt-4 text-center text-sm text-slate-500 dark:text-slate-400">
              Sudah punya akun?{' '}
              <Button variant="link" className="p-0 h-auto" onClick={onSwitchToLogin}>
                Masuk di sini
              </Button>
            </p>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
};

export default Register;