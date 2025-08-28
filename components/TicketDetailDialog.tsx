import React, { useRef, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from './ui/Dialog';
import Button from './ui/Button';
import { Event, Transaction, TicketTier } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { CalendarIcon, UsersIcon, TicketIcon, SpinnerIcon } from './ui/Icons';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';


interface TicketDetailDialogProps {
  isOpen: boolean;
  onClose: () => void;
  transaction: Transaction;
  event: Event;
}

const TicketDetailDialog: React.FC<TicketDetailDialogProps> = ({ isOpen, onClose, transaction, event }) => {
  const { user } = useAuth();
  const ticketRef = useRef<HTMLDivElement>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  
  const tier = event.ticketTiers.find(t => t.id === transaction.tierId);
  
  const qrData = JSON.stringify({
    transactionId: transaction.id,
    eventId: event.id,
    eventName: event.name,
    userId: user?.id,
    userName: user?.name,
    tier: tier?.name,
    quantity: transaction.quantity
  });
  
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(qrData)}`;

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPdf = () => {
    if (isDownloading || !ticketRef.current) return;
    
    const input = ticketRef.current;
    setIsDownloading(true);
    
    // Add a class for PDF rendering
    input.classList.add('pdf-render-fix');

    // Use a short timeout to allow the UI to update (e.g., hide the footer) before capturing
    setTimeout(() => {
        html2canvas(input, {
            scale: 2, // Higher scale for better quality
            useCORS: true, // Needed for external images like the QR code
            backgroundColor: '#ffffff',
        }).then(canvas => {
            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF({
                orientation: 'portrait',
                unit: 'px',
                format: [canvas.width, canvas.height]
            });

            pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height);

            const safeUserName = user?.name?.replace(/[^a-zA-Z0-9]/g, '_') || 'user';
            const safeEventName = event.name.replace(/[^a-zA-Z0-9]/g, '_') || 'event';

            pdf.save(`tiket-${safeEventName}-${safeUserName}.pdf`);
        }).catch(err => {
            console.error("PDF generation failed:", err);
            // You could show an error toast to the user here
        }).finally(() => {
            // Remove the class after rendering
            input.classList.remove('pdf-render-fix');
            setIsDownloading(false);
        });
    }, 100);
  };


  return (
    <Dialog isOpen={isOpen} onClose={onClose}>
      <div ref={ticketRef} className="ticket-dialog-printable">
        <DialogHeader className="print-only-text-black">
          <DialogTitle>Detail Tiket Digital</DialogTitle>
          <DialogDescription>
            Ini adalah tiket resmi Anda. Tunjukkan kode QR di pintu masuk.
          </DialogDescription>
        </DialogHeader>
        <DialogContent className="flex flex-col items-center gap-8 py-4 print-only-text-black">
          <div className="w-full space-y-4">
            <div className="p-4 bg-slate-100 dark:bg-slate-800 rounded-lg">
                <p className="text-sm text-slate-500 dark:text-slate-400">Konser</p>
                <p className="text-xl font-bold">{event.name}</p>
                <p className="text-md text-slate-600 dark:text-slate-300">oleh {event.artist}</p>
            </div>
            
            <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="space-y-1">
                    <p className="text-slate-500 dark:text-slate-400">Tanggal & Waktu</p>
                    <p className="font-semibold">{new Date(event.date).toLocaleString('id-ID', { dateStyle: 'full', timeStyle: 'short' })}</p>
                </div>
                <div className="space-y-1">
                    <p className="text-slate-500 dark:text-slate-400">Lokasi</p>
                    <p className="font-semibold">{event.location}</p>
                </div>
                 <div className="space-y-1">
                    <p className="text-slate-500 dark:text-slate-400">Pemegang Tiket</p>
                    <p className="font-semibold">{user?.name}</p>
                </div>
                 <div className="space-y-1">
                    <p className="text-slate-500 dark:text-slate-400">Kategori Tiket</p>
                    <p className="font-semibold">{tier?.name} (x{transaction.quantity})</p>
                </div>
            </div>
            <p className="text-xs text-slate-400 dark:text-slate-500 pt-4">ID Transaksi: {transaction.id}</p>
          </div>

          <div className="flex flex-col items-center justify-center space-y-2">
             <div className="p-2 bg-white rounded-lg shadow-md qr-code-bg">
                <img src={qrCodeUrl} alt="Ticket QR Code" className="w-48 aspect-square" crossOrigin="anonymous" />
             </div>
             <p className="text-sm font-semibold">Pindai Kode QR Ini</p>
          </div>
        </DialogContent>
        <DialogFooter className={`no-print ${isDownloading ? 'hidden' : ''}`}>
            <Button type="button" variant="outline" onClick={onClose}>Tutup</Button>
            <Button type="button" variant="outline" onClick={handlePrint}>Cetak</Button>
            <Button type="button" onClick={handleDownloadPdf} disabled={isDownloading}>
                {isDownloading && <SpinnerIcon className="mr-2 h-4 w-4" />}
                {isDownloading ? 'Mengunduh...' : 'Unduh PDF'}
            </Button>
        </DialogFooter>
      </div>
    </Dialog>
  );
};

export default TicketDetailDialog;