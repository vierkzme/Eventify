import React, { useState, FormEvent } from 'react';
import { useAuth } from '../contexts/AuthContext';
import Button from './ui/Button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from './ui/Card';
import Input from './ui/Input';
import Label from './ui/Label';
import { SpinnerIcon } from './ui/Icons';

interface ForgotPasswordProps {
  onSwitchToLogin: () => void;
}

const ArrowLeftIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="m12 19-7-7 7-7"/>
        <path d="M19 12H5"/>
    </svg>
);

const ForgotPassword: React.FC<ForgotPasswordProps> = ({ onSwitchToLogin }) => {
    type Step = 'enter-email' | 'enter-code' | 'reset-password' | 'success';
    const [step, setStep] = useState<Step>('enter-email');
    const [email, setEmail] = useState('');
    const [code, setCode] = useState('');
    const [generatedCode, setGeneratedCode] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    
    const { users, resetPassword } = useAuth();

    const handleSendCode = async (e: FormEvent) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        const userExists = users.some(u => u.email === email);
        if (!userExists) {
            setError('Email tidak terdaftar di sistem kami.');
            setIsLoading(false);
            return;
        }

        // Simulate sending code
        await new Promise(res => setTimeout(res, 1000)); 
        const newCode = Math.floor(100000 + Math.random() * 900000).toString();
        setGeneratedCode(newCode);
        console.log(`Verification Code for ${email}: ${newCode}`); // For testing/demo purposes

        setIsLoading(false);
        setStep('enter-code');
    };

    const handleVerifyCode = async (e: FormEvent) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        await new Promise(res => setTimeout(res, 500)); 

        if (code !== generatedCode) {
            setError('Kode verifikasi salah. Silakan coba lagi.');
            setIsLoading(false);
            return;
        }

        setIsLoading(false);
        setStep('reset-password');
    };

    const handleResetPassword = async (e: FormEvent) => {
        e.preventDefault();
        setError('');

        if (password.length < 6) {
            setError('Password minimal harus 6 karakter.');
            return;
        }
        if (password !== confirmPassword) {
            setError('Password baru tidak cocok.');
            return;
        }
        
        setIsLoading(true);
        try {
            await resetPassword(email, password);
            setIsLoading(false);
            setStep('success');
        } catch (err: any) {
            setError(err.message || 'Terjadi kesalahan saat mereset password.');
            setIsLoading(false);
        }
    };
    
    const renderContent = () => {
        switch (step) {
            case 'enter-email':
                return (
                    <form onSubmit={handleSendCode}>
                        <CardHeader className="text-center pt-12">
                            <CardTitle>Lupa Password</CardTitle>
                            <CardDescription>Masukkan email Anda untuk menerima kode verifikasi.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="email">Email</Label>
                                <Input id="email" type="email" placeholder="nama@contoh.com" required value={email} onChange={e => setEmail(e.target.value)} disabled={isLoading} />
                            </div>
                            {error && <p className="text-sm text-red-500 dark:text-red-400">{error}</p>}
                        </CardContent>
                        <CardFooter className="flex flex-col items-stretch">
                            <Button type="submit" disabled={isLoading}>{isLoading ? <><SpinnerIcon className="mr-2 h-4 w-4"/> Mengirim...</> : 'Kirim Kode'}</Button>
                        </CardFooter>
                    </form>
                );
            case 'enter-code':
                return (
                    <form onSubmit={handleVerifyCode}>
                        <CardHeader className="text-center pt-12">
                            <CardTitle>Masukkan Kode Verifikasi</CardTitle>
                            <CardDescription>Kami telah mengirimkan kode 6 digit ke <span className="font-semibold text-slate-800 dark:text-slate-200">{email}</span>.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="code">Kode Verifikasi</Label>
                                <Input id="code" type="text" inputMode="numeric" pattern="\d{6}" maxLength={6} required value={code} onChange={e => setCode(e.target.value)} disabled={isLoading} />
                            </div>
                            {error && <p className="text-sm text-red-500 dark:text-red-400">{error}</p>}
                        </CardContent>
                        <CardFooter className="flex flex-col items-stretch">
                            <Button type="submit" disabled={isLoading}>{isLoading ? <><SpinnerIcon className="mr-2 h-4 w-4"/> Memverifikasi...</> : 'Verifikasi'}</Button>
                            <Button variant="link" type="button" className="mt-2 text-sm" onClick={() => { setStep('enter-email'); setError(''); }}>Kembali</Button>
                        </CardFooter>
                    </form>
                );
            case 'reset-password':
                return (
                    <form onSubmit={handleResetPassword}>
                        <CardHeader className="text-center pt-12">
                            <CardTitle>Atur Password Baru</CardTitle>
                            <CardDescription>Masukkan password baru Anda.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="password">Password Baru</Label>
                                <Input id="password" type="password" required value={password} onChange={e => setPassword(e.target.value)} disabled={isLoading} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="confirm-password">Konfirmasi Password Baru</Label>
                                <Input id="confirm-password" type="password" required value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} disabled={isLoading} />
                            </div>
                            {error && <p className="text-sm text-red-500 dark:text-red-400">{error}</p>}
                        </CardContent>
                        <CardFooter className="flex flex-col items-stretch">
                            <Button type="submit" disabled={isLoading}>{isLoading ? <><SpinnerIcon className="mr-2 h-4 w-4"/> Menyimpan...</> : 'Atur Ulang Password'}</Button>
                        </CardFooter>
                    </form>
                );
            case 'success':
                return (
                    <>
                        <CardHeader className="text-center pt-12">
                            <CardTitle>Password Berhasil Diubah!</CardTitle>
                            <CardDescription>Anda sekarang dapat masuk dengan password baru Anda.</CardDescription>
                        </CardHeader>
                        <CardFooter>
                            <Button className="w-full" onClick={onSwitchToLogin}>Kembali ke Halaman Masuk</Button>
                        </CardFooter>
                    </>
                );
        }
    };
    
    return (
        <div className="flex items-center justify-center min-h-screen bg-slate-50 dark:bg-slate-950 p-4">
            <Card className="w-full max-w-sm relative">
                 <Button variant="ghost" size="icon" className="absolute top-4 left-4" onClick={onSwitchToLogin}>
                    <ArrowLeftIcon className="h-4 w-4" />
                    <span className="sr-only">Kembali ke Halaman Masuk</span>
                </Button>
                {renderContent()}
            </Card>
        </div>
    );
};

export default ForgotPassword;