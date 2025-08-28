import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/Dialog';
import { Event, Transaction } from '../types';
import Button from './ui/Button';
import { useTickets } from '../contexts/TicketContext';
import jsQR from 'jsqr';

interface TicketVerifierProps {
  isOpen: boolean;
  onClose: () => void;
  event: Event;
}

type ScanStatus = 'idle' | 'scanning' | 'success' | 'warning' | 'error' | 'not_found' | 'wrong_event';

interface ScanResult {
    status: ScanStatus;
    message: string;
    details?: any;
}

const TicketVerifier: React.FC<TicketVerifierProps> = ({ isOpen, onClose, event }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [scanResult, setScanResult] = useState<ScanResult>({ status: 'idle', message: 'Arahkan kamera ke kode QR tiket.' });
  const [isCameraOn, setIsCameraOn] = useState(false);
  const { transactions, markAsUsed } = useTickets();

  const getStatusClasses = (status: ScanStatus) => {
    switch (status) {
      case 'success': return 'bg-green-100 dark:bg-green-900/50 text-green-700 dark:text-green-300 border-green-500/50';
      case 'warning': return 'bg-yellow-100 dark:bg-yellow-900/50 text-yellow-700 dark:text-yellow-300 border-yellow-500/50';
      case 'error':
      case 'not_found':
      case 'wrong_event':
          return 'bg-red-100 dark:bg-red-900/50 text-red-700 dark:text-red-300 border-red-500/50';
      default: return 'bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-700';
    }
  };
  
  const stopCamera = useCallback(() => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setIsCameraOn(false);
  }, []);

  const handleScan = useCallback((data: string) => {
    stopCamera();
    try {
      const ticketData = JSON.parse(data);
      if (!ticketData.transactionId || !ticketData.eventId) throw new Error("Format QR tidak valid.");
      
      if(ticketData.eventId !== event.id){
          setScanResult({ status: 'wrong_event', message: 'Tiket tidak valid untuk konser ini.', details: ticketData });
          return;
      }

      const transaction = transactions.find(t => t.id === ticketData.transactionId);
      if (!transaction) {
        setScanResult({ status: 'not_found', message: 'Tiket tidak ditemukan.', details: ticketData });
        return;
      }

      if (transaction.status === 'Berhasil') {
        markAsUsed(transaction.id).then(success => {
            if (success) {
                setScanResult({ status: 'success', message: 'Verifikasi Berhasil!', details: ticketData });
            } else {
                 setScanResult({ status: 'error', message: 'Gagal memperbarui status tiket.', details: ticketData });
            }
        });
      } else if (transaction.status === 'Telah Digunakan') {
        setScanResult({ status: 'warning', message: 'Tiket ini sudah digunakan.', details: ticketData });
      } else {
        setScanResult({ status: 'error', message: `Status tiket tidak valid: ${transaction.status}`, details: ticketData });
      }
    } catch (e) {
      setScanResult({ status: 'error', message: 'Gagal memproses kode QR. Format tidak dikenal.' });
    }
  }, [event.id, transactions, markAsUsed, stopCamera]);


  const startCamera = useCallback(async () => {
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play();
          setIsCameraOn(true);
          setScanResult({ status: 'scanning', message: 'Pindai kode QR...' });
        }
      } catch (err) {
        console.error("Error accessing camera:", err);
        setScanResult({ status: 'error', message: 'Gagal mengakses kamera. Pastikan izin telah diberikan.' });
      }
    } else {
         setScanResult({ status: 'error', message: 'Perangkat tidak mendukung akses kamera.' });
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      startCamera();
    } else {
      stopCamera();
    }
    
    // Cleanup on unmount
    return () => stopCamera();
  }, [isOpen, startCamera, stopCamera]);


  useEffect(() => {
    if (!isCameraOn) return;

    let animationFrameId: number;

    const scanFrame = () => {
      if (!videoRef.current || videoRef.current.paused || videoRef.current.ended || !canvasRef.current) {
        animationFrameId = requestAnimationFrame(scanFrame);
        return;
      }

      const canvas = canvasRef.current;
      const video = videoRef.current;
      const context = canvas.getContext('2d', { willReadFrequently: true });

      if (context && video.videoWidth > 0) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        
        try {
            const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
            const code = jsQR(imageData.data, imageData.width, imageData.height, {
                inversionAttempts: "dontInvert",
            });

            if (code) {
                handleScan(code.data);
                return; // Stop scanning
            }
        } catch(e) {
            console.error(e);
        }
      }
      animationFrameId = requestAnimationFrame(scanFrame);
    };

    animationFrameId = requestAnimationFrame(scanFrame);
    return () => cancelAnimationFrame(animationFrameId);
  }, [isCameraOn, handleScan]);


  const resetScanner = () => {
      if(isCameraOn) return;
      setScanResult({ status: 'idle', message: 'Arahkan kamera ke kode QR tiket.'});
      startCamera();
  }

  return (
    <Dialog isOpen={isOpen} onClose={onClose} className="max-w-md">
      <DialogHeader>
        <DialogTitle>Verifikasi Tiket: {event.name}</DialogTitle>
        <DialogDescription>Pindai kode QR pada tiket digital atau cetak milik pelanggan.</DialogDescription>
      </DialogHeader>
      <DialogContent>
        <div className="relative w-full aspect-square bg-slate-900 rounded-lg overflow-hidden">
          <video ref={videoRef} playsInline className="w-full h-full object-cover" />
          <canvas ref={canvasRef} className="hidden" />
          {!isCameraOn && scanResult.status !== 'error' && (
              <div className="absolute inset-0 flex items-center justify-center text-white">Menyalakan kamera...</div>
          )}
        </div>
        <div className={`mt-4 p-4 rounded-lg border text-center ${getStatusClasses(scanResult.status)}`}>
           <p className="font-semibold">{scanResult.message}</p>
           {scanResult.details && (
               <div className="text-xs mt-2 text-left">
                   <p><strong>Pembeli:</strong> {scanResult.details.userName}</p>
                   <p><strong>Kategori:</strong> {scanResult.details.tier} (x{scanResult.details.quantity})</p>
               </div>
           )}
        </div>
        <div className="mt-4">
            <Button className="w-full" onClick={resetScanner} disabled={isCameraOn}>Pindai Lagi</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default TicketVerifier;