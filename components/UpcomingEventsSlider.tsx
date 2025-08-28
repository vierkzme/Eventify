
import React, { useRef, useMemo, useState, useLayoutEffect, useCallback } from 'react';
import { Event } from '../types';
import { useTickets } from '../contexts/TicketContext';
import Button from './ui/Button';

const ChevronLeftIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="m15 18-6-6 6-6"/></svg>
);
const ChevronRightIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="m9 18 6-6-6-6"/></svg>
);


interface UpcomingEventsSliderProps {
    onEventSelect: (event: Event) => void;
}

const UpcomingEventsSlider: React.FC<UpcomingEventsSliderProps> = ({ onEventSelect }) => {
    const { events } = useTickets();
    const sliderRef = useRef<HTMLDivElement>(null);
    const [showLeftArrow, setShowLeftArrow] = useState(false);
    const [showRightArrow, setShowRightArrow] = useState(false);

    const upcomingEvents = useMemo(() => {
        return events.filter(event => event.status === 'Akan Datang');
    }, [events]);

    const checkArrows = useCallback(() => {
        if (sliderRef.current) {
            const { scrollLeft, scrollWidth, clientWidth } = sliderRef.current;
            setShowLeftArrow(scrollLeft > 1);
            setShowRightArrow(scrollLeft < scrollWidth - clientWidth - 1);
        }
    }, []);

    useLayoutEffect(() => {
        const slider = sliderRef.current;
        if (slider) {
            checkArrows();
            slider.addEventListener('scroll', checkArrows, { passive: true });
            window.addEventListener('resize', checkArrows);

            return () => {
                slider.removeEventListener('scroll', checkArrows);
                window.removeEventListener('resize', checkArrows);
            };
        }

        // Return empty cleanup function if no slider
        return () => {};
    }, [upcomingEvents, checkArrows]);

    const scroll = (direction: 'left' | 'right') => {
        if (sliderRef.current) {
            const { clientWidth } = sliderRef.current;
            const scrollAmount = clientWidth * 0.8;
            sliderRef.current.scrollBy({
                left: direction === 'left' ? -scrollAmount : scrollAmount,
                behavior: 'smooth',
            });
        }
    };

    // Show empty state if no upcoming events
    if (upcomingEvents.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-16 px-4 sm:px-6 lg:px-8">
                <div className="text-center">
                    <div className="mx-auto h-24 w-24 text-slate-400 mb-4">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 6v.75m0 3v.75m0 3v.75m0 3V18m-9-5.25h5.25M7.5 15h3M3.375 5.25c-.621 0-1.125.504-1.125 1.125v3.026a2.999 2.999 0 010 5.198v3.026c0 .621.504 1.125 1.125 1.125h17.25c.621 0 1.125-.504 1.125-1.125v-3.026a2.999 2.999 0 010-5.198V6.375c0-.621-.504-1.125-1.125-1.125H3.375z" />
                        </svg>
                    </div>
                    <h3 className="text-xl font-semibold text-slate-300 mb-2">Belum Ada Konser yang Akan Datang</h3>
                    <p className="text-slate-400 max-w-md">
                        Saat ini belum ada konser yang dijadwalkan. Pantau terus halaman ini untuk update konser terbaru!
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="relative group/slider">
            <div
                ref={sliderRef}
                className="flex gap-6 px-4 sm:px-6 lg:px-8 no-scrollbar overflow-x-auto scroll-smooth"
            >
                {upcomingEvents.map((event) => (
                    <div
                        key={event.id}
                        className="flex-shrink-0 w-[70vw] sm:w-[35vw] md:w-[25vw] lg:w-[20vw] group cursor-pointer"
                        onClick={() => onEventSelect(event)}
                    >
                        <div className="relative aspect-[3/4] w-full rounded-2xl shadow-xl overflow-hidden">
                            <img
                                src={
                                  event.image_url
                                    ? (event.image_url.startsWith('http') ? event.image_url : `http://localhost:3002${event.image_url}`)
                                    : 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=800&auto=format&fit=crop'
                                }
                                alt={`Promotional image for ${event.name}`}
                                className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 ease-in-out group-hover:scale-110"
                                onError={(e) => {
                                  e.currentTarget.src = 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=800&auto=format&fit=crop';
                                }}
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />

                            <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
                                <h3 className="text-xl font-bold text-shadow">{event.name}</h3>
                                <p className="text-sm font-medium text-slate-200 text-shadow">{event.artist}</p>
                                <p className="text-xs text-slate-300 mt-2">
                                    {new Date(event.date).toLocaleDateString('id-ID', {
                                        month: 'long',
                                        day: 'numeric',
                                        year: 'numeric',
                                    })}
                                </p>
                                <Button
                                    size="sm"
                                    className="mt-3 w-full backdrop-blur-sm bg-white/20 hover:bg-white hover:text-slate-900 border-white/50 text-white pointer-events-none"
                                >
                                    Lihat Detail
                                </Button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {showLeftArrow && (
                <button
                    onClick={() => scroll('left')}
                    className="absolute left-2 top-1/2 -translate-y-1/2 z-10 flex items-center justify-center w-10 h-20 bg-black/40 hover:bg-black/60 rounded-lg text-white/80 hover:text-white transition-all opacity-0 group-hover/slider:opacity-100 disabled:opacity-0 disabled:cursor-default"
                    aria-label="Scroll left"
                >
                    <ChevronLeftIcon className="h-6 w-6" />
                </button>
            )}

            {showRightArrow && (
                <button
                    onClick={() => scroll('right')}
                    className="absolute right-2 top-1/2 -translate-y-1/2 z-10 flex items-center justify-center w-10 h-20 bg-black/40 hover:bg-black/60 rounded-lg text-white/80 hover:text-white transition-all opacity-0 group-hover/slider:opacity-100 disabled:opacity-0 disabled:cursor-default"
                    aria-label="Scroll right"
                >
                    <ChevronRightIcon className="h-6 w-6" />
                </button>
            )}
        </div>
    );
};

export default UpcomingEventsSlider;
