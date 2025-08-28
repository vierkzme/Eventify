
import React, { useRef, useState } from 'react';
import { motion, Variants, useScroll, useTransform } from 'framer-motion';
import Button from './ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/Card';
import { TicketIcon, CalendarIcon, UsersIcon } from './ui/Icons';
import UpcomingEventsSlider from './UpcomingEventsSlider';
import { Event } from '../types';
import EventDetailModal from './EventDetailModal';

interface LandingPageProps {
  onNavigateToLogin: () => void;
  onNavigateToRegister: () => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onNavigateToLogin, onNavigateToRegister }) => {
    const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);

    const FADE_IN_ANIMATION_VARIANTS: Variants = {
        hidden: { opacity: 0, y: 10 },
        show: { opacity: 1, y: 0, transition: { type: 'spring' } },
    };

    const heroRef = useRef(null);
    const { scrollYProgress } = useScroll({
        target: heroRef,
        offset: ['start start', 'end start'],
    });

    const yText = useTransform(scrollYProgress, [0, 1], ['0%', '200%']);
    const opacityText = useTransform(scrollYProgress, [0, 0.6], [1, 0]);
    const yBg = useTransform(scrollYProgress, [0, 1], ['0%', '30%']);

    return (
        <div className="flex flex-col min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-50">
            <EventDetailModal
                event={selectedEvent}
                onClose={() => setSelectedEvent(null)}
                onNavigateToRegister={onNavigateToRegister}
            />

            <header className="sticky top-0 z-50 w-full border-b border-slate-200/80 dark:border-slate-800/80 bg-white/80 dark:bg-slate-950/80 backdrop-blur-sm">
                <div className="container mx-auto flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center space-x-2">
                        <TicketIcon className="h-6 w-6 text-slate-900 dark:text-slate-50" />
                        <span className="font-bold text-lg">Eventify</span>
                    </div>
                    <nav className="flex items-center space-x-2">
                        <Button variant="ghost" onClick={onNavigateToLogin}>Masuk</Button>
                        <Button onClick={onNavigateToRegister}>Daftar</Button>
                    </nav>
                </div>
            </header>

            <main className="flex-grow">
                {/* Hero Section with Parallax */}
                <section
                    ref={heroRef}
                    className="relative w-full h-[90vh] sm:h-screen overflow-hidden"
                >
                    <motion.div
                        className="absolute inset-0 z-0"
                        style={{ y: yBg }}
                    >
                        <img 
                            src="https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=2400&auto=format&fit=crop"
                            alt="Audience at a concert"
                            className="w-full h-full object-cover"
                            aria-hidden="true"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 to-black/60 z-10" />
                    </motion.div>
                    
                    <div className="relative z-20 flex h-full items-center justify-center">
                        <motion.div
                            style={{ y: yText, opacity: opacityText }}
                            className="flex flex-col items-center text-center text-white px-4"
                        >
                            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tighter max-w-4xl text-shadow-md">
                               Panggung Konser Impianmu Menanti
                            </h1>
                            <p className="mt-6 max-w-2xl text-lg text-slate-200 text-shadow">
                                Jelajahi jadwal konser terbaru dari musisi favoritmu, mulai dari bintang pop hingga band rock legendaris. Amankan tiketmu sekarang!
                            </p>
                            <div className="mt-8 flex flex-col sm:flex-row gap-4">
                                <Button size="lg" onClick={onNavigateToRegister}>Jelajahi Konser</Button>
                                <Button size="lg" variant="outline" className="border-white text-white backdrop-blur-sm bg-white/10 hover:bg-white hover:text-slate-900" onClick={onNavigateToLogin}>Masuk Akun</Button>
                            </div>
                        </motion.div>
                    </div>
                </section>
                
                {/* Custom Section Divider */}
                <div className="-mt-16 sm:-mt-24 md:-mt-32 relative z-10 pointer-events-none">
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 1440 120"
                        preserveAspectRatio="none"
                        className="w-full h-auto block"
                        aria-hidden="true"
                    >
                        <defs>
                        <linearGradient id="divider-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" stopColor="#E50914" />
                            <stop offset="50%" stopColor="#DB00FF" />
                            <stop offset="100%" stopColor="#E50914" />
                        </linearGradient>
                        </defs>
                        <path
                        d="M0,80 Q720,120 1440,80 L1440,120 L0,120 Z"
                        fill="#000000"
                        />
                        <path
                        d="M0,80 Q720,120 1440,80"
                        fill="none"
                        stroke="url(#divider-gradient)"
                        strokeWidth="3"
                        />
                    </svg>
                </div>
                
                {/* Upcoming Events Slider */}
                <section id="upcoming" className="w-full bg-black py-16 sm:py-24 overflow-hidden">
                    <motion.div
                        initial="hidden"
                        whileInView="show"
                        viewport={{ once: true, amount: 0.3 }}
                        variants={{
                            hidden: {},
                            show: { transition: { staggerChildren: 0.2 } },
                        }}
                        className="container mx-auto px-4 sm:px-6 lg:px-8"
                    >
                        <motion.h2 variants={FADE_IN_ANIMATION_VARIANTS} className="text-3xl sm:text-4xl font-bold tracking-tight text-center text-slate-50">Segera Hadir</motion.h2>
                        <motion.p variants={FADE_IN_ANIMATION_VARIANTS} className="mt-4 text-center max-w-2xl mx-auto text-slate-400">
                            Jangan lewatkan konser-konser paling ditunggu yang akan segera digelar.
                        </motion.p>
                    </motion.div>
                    <motion.div
                        initial="hidden"
                        whileInView="show"
                        viewport={{ once: true, amount: 0.2 }}
                        variants={FADE_IN_ANIMATION_VARIANTS}
                        className="mt-12"
                    >
                        <UpcomingEventsSlider onEventSelect={setSelectedEvent} />
                    </motion.div>
                </section>


                {/* Features Section */}
                <section id="features" className="container mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 bg-black">
                    <motion.div
                         initial="hidden"
                         whileInView="show"
                         viewport={{ once: true, amount: 0.3 }}
                         variants={{
                            hidden: {},
                            show: { transition: { staggerChildren: 0.2 } },
                         }}
                    >
                        <motion.h2 variants={FADE_IN_ANIMATION_VARIANTS} className="text-3xl sm:text-4xl font-bold tracking-tight text-center text-slate-50">Semua yang Anda Butuhkan di Satu Tempat</motion.h2>
                        <motion.p variants={FADE_IN_ANIMATION_VARIANTS} className="mt-4 text-center max-w-2xl mx-auto text-slate-400">
                           Temukan konser yang sesuai selera musikmu, beli tiket dengan aman, dan kelola semua tiket digitalmu di satu tempat yang nyaman.
                        </motion.p>

                        <div className="mt-12 grid gap-8 md:grid-cols-3">
                           <motion.div variants={FADE_IN_ANIMATION_VARIANTS}>
                            <Card className="h-full bg-white dark:bg-slate-950">
                                <CardHeader className="flex flex-row items-center gap-4">
                                    <div className="bg-primary-100 dark:bg-primary-900/50 p-2 rounded-lg text-slate-900 dark:text-slate-50"><CalendarIcon className="h-6 w-6"/></div>
                                    <CardTitle>Temukan Konser Eksklusif</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-slate-600 dark:text-slate-400">Dari tur stadion artis papan atas hingga gig intim di panggung lokal, jangan pernah lewatkan penampilan langsung dari musisi favoritmu.</p>
                                </CardContent>
                            </Card>
                           </motion.div>
                           <motion.div variants={FADE_IN_ANIMATION_VARIANTS}>
                            <Card className="h-full bg-white dark:bg-slate-950">
                                <CardHeader className="flex flex-row items-center gap-4">
                                     <div className="bg-primary-100 dark:bg-primary-900/50 p-2 rounded-lg text-slate-900 dark:text-slate-50"><TicketIcon className="h-6 w-6"/></div>
                                    <CardTitle>Pembelian Tiket Mudah</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-slate-600 dark:text-slate-400">Beli tiket konser favoritmu hanya dengan beberapa klik. Proses pembayaran kami yang aman dan cepat memastikan pengalaman tanpa hambatan.</p>
                                </CardContent>
                            </Card>
                           </motion.div>
                           <motion.div variants={FADE_IN_ANIMATION_VARIANTS}>
                            <Card className="h-full bg-white dark:bg-slate-950">
                                <CardHeader className="flex flex-row items-center gap-4">
                                     <div className="bg-primary-100 dark:bg-primary-900/50 p-2 rounded-lg text-slate-900 dark:text-slate-50"><UsersIcon className="h-6 w-6"/></div>
                                    <CardTitle>Tiket Digital Anda</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-slate-600 dark:text-slate-400">Akses semua tiket Anda dengan mudah melalui dasbor pribadi. Tidak perlu lagi mencetak tiket, cukup tunjukkan dari ponsel Anda.</p>
                                </CardContent>
                            </Card>
                           </motion.div>
                        </div>
                    </motion.div>
                </section>
                
                {/* CTA Section */}
                <section className="bg-black container mx-auto px-4 sm:px-6 lg:px-8 py-24 sm:py-32 text-center">
                    <motion.div
                        initial="hidden"
                        whileInView="show"
                        viewport={{ once: true, amount: 0.5 }}
                        variants={{
                            hidden: {},
                            show: { transition: { staggerChildren: 0.2 } },
                        }}
                        className="flex flex-col items-center"
                    >
                        <motion.h2 variants={FADE_IN_ANIMATION_VARIANTS} className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-50">Jangan Ketinggalan Aksi Panggungnya</motion.h2>
                        <motion.p variants={FADE_IN_ANIMATION_VARIANTS} className="mt-4 max-w-xl text-slate-400">
                           Daftar sekarang untuk menjadi yang pertama tahu tentang penjualan tiket konser terbaru dan nikmati proses pembelian yang lebih cepat.
                        </motion.p>
                        <motion.div variants={FADE_IN_ANIMATION_VARIANTS} className="mt-8">
                            <Button size="lg" onClick={onNavigateToRegister}>Daftar Gratis</Button>
                        </motion.div>
                    </motion.div>
                </section>
            </main>

            <footer className="bg-black border-t border-slate-800">
                <div className="container mx-auto flex items-center justify-between px-4 sm:px-6 lg:px-8 py-6">
                    <p className="text-sm text-slate-400">&copy; {new Date().getFullYear()} Eventify. Semua Hak Dilindungi.</p>
                     <div className="flex items-center space-x-4">
                        <a href="#" className="text-sm text-slate-400 hover:text-slate-200">Ketentuan</a>
                        <a href="#" className="text-sm text-slate-400 hover:text-slate-200">Privasi</a>
                     </div>
                </div>
            </footer>
        </div>
    );
};

export default LandingPage;