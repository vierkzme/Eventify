
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Event } from '../types';
import Button from './ui/Button';
import { CalendarIcon } from './ui/Icons';

interface EventDetailModalProps {
    event: Event | null;
    onClose: () => void;
    onNavigateToRegister: () => void;
}

const XIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <line x1="18" y1="6" x2="6" y2="18"></line>
        <line x1="6" y1="6" x2="18" y2="18"></line>
    </svg>
);


const EventDetailModal: React.FC<EventDetailModalProps> = ({ event, onClose, onNavigateToRegister }) => {
    const [imageLoaded, setImageLoaded] = useState(false);
    const [imageError, setImageError] = useState(false);

    // Get proper image URL
    const getImageUrl = (event: Event) => {
        const imageUrl = event.imageUrl || event.image_url;
        if (!imageUrl) return null;

        if (imageUrl.startsWith('http')) {
            return imageUrl;
        }
        return `http://localhost:3002${imageUrl}`;
    };

    const handleImageLoad = () => {
        setImageLoaded(true);
        setImageError(false);
    };

    const handleImageError = () => {
        setImageLoaded(false);
        setImageError(true);
    };

    const imageUrl = event ? getImageUrl(event) : null;

    return (
        <AnimatePresence>
            {event && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={onClose}
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
                    aria-modal="true"
                    role="dialog"
                >
                    <motion.div
                        initial={{ scale: 0.95, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.95, opacity: 0 }}
                        transition={{ type: 'spring', damping: 25, stiffness: 180 }}
                        onClick={(e) => e.stopPropagation()}
                        className="relative w-full max-w-4xl aspect-[16/9] bg-slate-900 rounded-xl overflow-hidden shadow-2xl"
                    >
                        {/* Background Image */}
                        {imageUrl ? (
                            <>
                                {/* Loading State */}
                                {!imageLoaded && !imageError && (
                                    <div className="absolute inset-0 bg-slate-800 flex items-center justify-center">
                                        <div className="flex flex-col items-center gap-3">
                                            <div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                            <p className="text-white/70 text-sm">Loading image...</p>
                                        </div>
                                    </div>
                                )}

                                {/* Actual Image */}
                                <img
                                    src={imageUrl}
                                    alt={event.name}
                                    className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${
                                        imageLoaded && !imageError ? 'opacity-100' : 'opacity-0'
                                    }`}
                                    onLoad={handleImageLoad}
                                    onError={handleImageError}
                                />

                                {/* Error Fallback */}
                                {imageError && (
                                    <div className="absolute inset-0 bg-gradient-to-br from-slate-800 to-slate-900 flex items-center justify-center">
                                        <div className="flex flex-col items-center gap-4 text-white/70">
                                            <CalendarIcon className="w-24 h-24" />
                                            <p className="text-lg font-medium">Event Image</p>
                                            <p className="text-sm">Unable to load image</p>
                                        </div>
                                    </div>
                                )}
                            </>
                        ) : (
                            /* No Image Fallback */
                            <div className="absolute inset-0 bg-gradient-to-br from-slate-800 to-slate-900 flex items-center justify-center">
                                <div className="flex flex-col items-center gap-4 text-white/70">
                                    <CalendarIcon className="w-24 h-24" />
                                    <p className="text-lg font-medium">Event Image</p>
                                    <p className="text-sm">No image available</p>
                                </div>
                            </div>
                        )}
                        {/* Gradient Overlay */}
                        <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/60 to-transparent"></div>
                        
                        {/* Abstract Shapes Overlay */}
                        <div className="absolute inset-0 overflow-hidden opacity-30 mix-blend-soft-light">
                            <div className="absolute w-3/4 h-[150%] border-[40px] border-fuchsia-500 rounded-full" style={{ left: '-30%', bottom: '-50%' }}></div>
                            <div className="absolute w-3/4 h-[150%] border-[40px] border-fuchsia-500" style={{ right: '-40%', top: '-50%', transform: 'rotate(45deg)' }}></div>
                        </div>


                        {/* Close Button */}
                        <button
                            onClick={onClose}
                            className="absolute top-4 right-4 z-20 text-white/70 hover:text-white transition-colors"
                            aria-label="Close dialog"
                        >
                            <XIcon className="w-8 h-8"/>
                        </button>

                        {/* Content */}
                        <div className="relative z-10 flex flex-col justify-end h-full p-6 md:p-10 text-white w-full md:w-3/5 lg:w-1/2">
                            <motion.div 
                                initial={{ y: 20, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                transition={{ delay: 0.2, type: 'spring' }}
                                className="space-y-4"
                            >
                                <h2 className="text-4xl sm:text-5xl md:text-6xl font-black uppercase tracking-wider text-shadow-lg" style={{ fontFamily: "'Inter', sans-serif" }}>
                                    {event.name}
                                </h2>

                                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                                    <span className="text-lg font-bold">{new Date(event.date).getFullYear()}</span>
                                    <span className="px-2 py-0.5 border border-white/50 text-xs font-semibold rounded">13+</span>
                                    <span className="px-2 py-0.5 border border-white/50 text-xs font-semibold rounded">Concert</span>
                                    <span className="px-2 py-0.5 border border-white/50 text-xs font-semibold rounded">{event.genre}</span>
                                </div>
                                
                                <p className="text-sm sm:text-base text-slate-200 leading-relaxed text-shadow-sm line-clamp-3">
                                    {event.description}
                                </p>
                                
                                <Button size="lg" onClick={onNavigateToRegister} className="!bg-red-600 hover:!bg-red-700 !text-white !font-bold !text-lg !px-8 !py-3 !rounded-lg group/btn">
                                    Get Started
                                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="ml-2 h-5 w-5 transition-transform group-hover/btn:translate-x-1"><path d="m9 18 6-6-6-6"/></svg>
                                </Button>
                            </motion.div>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default EventDetailModal;
