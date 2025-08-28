import React, { useState } from 'react';
import { UsersIcon, ExternalLinkIcon, ZoomInIcon, ZoomOutIcon } from './Icons';

interface SeatingChartDisplayProps {
  seatMapUrl: string;
  eventName: string;
  venue: string;
  className?: string;
}

const SeatingChartDisplay: React.FC<SeatingChartDisplayProps> = ({
  seatMapUrl,
  eventName,
  venue,
  className = ""
}) => {
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const handleImageLoad = () => {
    setIsLoading(false);
    setHasError(false);
  };

  const handleImageError = () => {
    setIsLoading(false);
    setHasError(true);
  };

  const openFullscreen = () => {
    setIsFullscreen(true);
  };

  const closeFullscreen = () => {
    setIsFullscreen(false);
  };

  const openInNewTab = () => {
    window.open(seatMapUrl, '_blank');
  };

  // Construct proper URL
  const getImageUrl = (url: string) => {
    if (url.startsWith('http')) {
      return url;
    }
    return `http://localhost:3002${url}`;
  };

  if (hasError) {
    return (
      <div className="border-2 border-dashed border-red-300 dark:border-red-600 rounded-lg p-8 text-center bg-red-50 dark:bg-red-900/20">
        <UsersIcon className="h-12 w-12 text-red-400 mx-auto mb-3" />
        <p className="text-red-600 dark:text-red-400 font-medium">Gagal memuat denah tempat duduk</p>
        <p className="text-sm text-red-500 dark:text-red-500 mt-1">
          URL gambar tidak valid atau tidak dapat diakses
        </p>
        <button
          onClick={openInNewTab}
          className="mt-3 text-sm text-red-600 dark:text-red-400 hover:underline flex items-center gap-1 mx-auto"
        >
          <ExternalLinkIcon className="h-4 w-4" />
          Buka di tab baru
        </button>
      </div>
    );
  }

  return (
    <>
      <div className={`border dark:border-slate-700 rounded-lg overflow-hidden bg-white dark:bg-slate-800 shadow-lg ${className}`}>
        {/* Header */}
        <div className="px-4 py-3 bg-slate-50 dark:bg-slate-700 border-b dark:border-slate-600">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-medium text-slate-900 dark:text-slate-100">Denah Venue</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">{venue}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={openFullscreen}
                className="p-2 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-200 dark:hover:bg-slate-600 rounded-md transition-colors"
                title="Lihat ukuran penuh"
              >
                <ZoomInIcon className="h-4 w-4" />
              </button>
              <button
                onClick={openInNewTab}
                className="p-2 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-200 dark:hover:bg-slate-600 rounded-md transition-colors"
                title="Buka di tab baru"
              >
                <ExternalLinkIcon className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Image Container */}
        <div className="relative bg-white dark:bg-slate-800">
          {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center bg-slate-100 dark:bg-slate-700 min-h-[300px]">
              <div className="flex flex-col items-center gap-3">
                <div className="w-8 h-8 border-2 border-slate-400 border-t-transparent rounded-full animate-spin"></div>
                <p className="text-sm text-slate-600 dark:text-slate-400">Memuat denah tempat duduk...</p>
              </div>
            </div>
          )}
          
          <img
            src={getImageUrl(seatMapUrl)}
            alt={`Denah tempat duduk untuk ${eventName} di ${venue}`}
            className="w-full h-auto object-contain max-h-[500px] cursor-pointer hover:opacity-90 transition-opacity"
            onLoad={handleImageLoad}
            onError={handleImageError}
            onClick={openFullscreen}
            style={{ display: hasError ? 'none' : 'block' }}
          />
        </div>

        {/* Footer */}
        <div className="px-4 py-3 bg-slate-50 dark:bg-slate-700 border-t dark:border-slate-600">
          <p className="text-xs text-slate-500 dark:text-slate-400 text-center">
            Klik gambar untuk melihat dalam ukuran penuh. Gunakan denah ini sebagai referensi untuk memilih tempat duduk.
          </p>
        </div>
      </div>

      {/* Fullscreen Modal */}
      {isFullscreen && (
        <div 
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={closeFullscreen}
        >
          <div className="relative max-w-full max-h-full">
            <button
              onClick={closeFullscreen}
              className="absolute top-4 right-4 z-10 p-2 bg-black/50 text-white rounded-full hover:bg-black/70 transition-colors"
            >
              <ZoomOutIcon className="h-6 w-6" />
            </button>
            <img
              src={getImageUrl(seatMapUrl)}
              alt={`Denah tempat duduk untuk ${eventName} di ${venue}`}
              className="max-w-full max-h-full object-contain"
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        </div>
      )}
    </>
  );
};

export default SeatingChartDisplay;
