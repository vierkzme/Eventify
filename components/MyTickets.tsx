
import React, { useState, useEffect, useMemo } from 'react';
import { useTickets } from '../contexts/TicketContext';
import { useAuth } from '../contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/Card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/Table';
import { Badge } from './ui/Badge';

import { Event, Transaction } from '../types';
import { TicketIcon, SpinnerIcon } from './ui/Icons';
import Button from './ui/Button';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogDescription } from './ui/Dialog';
import MidtransPayment from './MidtransPayment';
import TicketDetailDialog from './TicketDetailDialog';

const useTimer = (expiryDate?: string) => {
    const [timeLeft, setTimeLeft] = useState(0);

    useEffect(() => {
        if (!expiryDate) {
            setTimeLeft(0);
            return;
        }

        const calculateTimeLeft = () => {
            const difference = +new Date(expiryDate) - +new Date();
            return difference > 0 ? Math.floor(difference / 1000) : 0;
        };
        
        setTimeLeft(calculateTimeLeft());

        const timer = setInterval(() => {
            setTimeLeft(calculateTimeLeft());
        }, 1000);

        return () => clearInterval(timer);
    }, [expiryDate]);

    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;

    return {
        timeLeft,
        formattedTime: `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
    };
};

const PendingTicketRow: React.FC<{ transaction: Transaction; event: Event; onContinuePayment: (transaction: Transaction) => void; }> = ({ transaction, event, onContinuePayment }) => {
    const { timeLeft, formattedTime } = useTimer(transaction.expiryDate);
    const tier = event.ticketTiers.find(t => t.id === transaction.tierId);

    return (
        <TableRow key={transaction.id}>
            <TableCell>
                {event.image_url ? (
                    <img
                      src={event.image_url.startsWith('http') ? event.image_url : `http://localhost:3002${event.image_url}`}
                      alt={event.name}
                      className="h-10 w-16 object-cover rounded-md bg-slate-200"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                        e.currentTarget.nextElementSibling?.classList.remove('hidden');
                      }}
                    />
                ) : null}
                <div className={`h-10 w-16 bg-slate-200 dark:bg-slate-700 rounded-md flex items-center justify-center ${event.image_url ? 'hidden' : ''}`}>
                    <TicketIcon className="h-5 w-5 text-slate-400" />
                </div>
            </TableCell>
            <TableCell className="font-medium">
                <div>{event.name} ({tier?.name})</div>
                <div className="text-xs text-slate-500 dark:text-slate-400">{new Date(event.date).toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</div>
            </TableCell>
            <TableCell>{new Date(transaction.purchaseDate).toLocaleDateString('id-ID', { year: 'numeric', month: 'short', day: 'numeric' })}</TableCell>
            <TableCell className="text-center">{transaction.quantity}</TableCell>
            <TableCell className="text-right">{new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(transaction.totalPrice)}</TableCell>
            <TableCell className="text-center">
                 <Badge variant="warning">{transaction.status}</Badge>
                 <div className="text-xs text-slate-500 mt-1">Sisa waktu: {formattedTime}</div>
            </TableCell>
            <TableCell className="text-right">
                <Button size="sm" onClick={() => onContinuePayment(transaction)} disabled={timeLeft <= 0}>
                    Lanjutkan Pembayaran
                </Button>
            </TableCell>
        </TableRow>
    )
}


const MyTickets: React.FC = () => {
  const { user } = useAuth();
  const { transactions: allTransactions, events, confirmPurchase, cancelTransaction } = useTickets();

  const [paymentTransaction, setPaymentTransaction] = useState<Transaction | null>(null);
  const [ticketToView, setTicketToView] = useState<Transaction | null>(null);
  const [isVerifyingPayment, setIsVerifyingPayment] = useState(false);
  const [purchaseSuccess, setPurchaseSuccess] = useState(false);

  useEffect(() => {
    // Auto-cancel expired transactions on load
    const now = new Date();
    allTransactions.forEach(t => {
      if (t.status === 'Tertunda' && t.expiryDate && new Date(t.expiryDate) < now) {
        cancelTransaction(t.id);
      }
    });
  }, []); // Run once on component mount

  const { userTransactions, pendingTransactions } = useMemo(() => {
    const filtered = allTransactions
        .filter(t => t.userId === user?.id)
        .sort((a,b) => new Date(b.purchaseDate).getTime() - new Date(a.purchaseDate).getTime());
    
    return {
        userTransactions: filtered.filter(t => t.status !== 'Tertunda'),
        pendingTransactions: filtered.filter(t => t.status === 'Tertunda'),
    };
  }, [allTransactions, user?.id]);

  const eventsMap = new Map(events.map(event => [event.id, event]));

  const getStatusVariant = (status: Transaction['status']): 'success' | 'warning' | 'destructive' | 'secondary' => {
    switch (status) {
      case 'Berhasil': return 'success';
      case 'Tertunda': return 'warning';
      case 'Gagal': return 'destructive';
      case 'Dibatalkan':
      case 'Telah Digunakan': 
        return 'secondary';
      default: return 'secondary';
    }
  };

  const handleContinuePayment = (transaction: Transaction) => {
    setPurchaseSuccess(false);
    setIsVerifyingPayment(false);
    setPaymentTransaction(transaction);
  };
  
  const handleClosePaymentDialog = () => {
      setPaymentTransaction(null);
  };

  const handleConfirmPayment = async () => {
    if (!paymentTransaction) return;
    setIsVerifyingPayment(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 2500));
      await confirmPurchase(paymentTransaction.id);
      setPurchaseSuccess(true);
      setPaymentTransaction(null);
    } catch (error) {
      console.error("Purchase failed:", error);
    } finally {
      setIsVerifyingPayment(false);
    }
  };

  const handleTimeout = async () => {
      if (!paymentTransaction) return;
      await cancelTransaction(paymentTransaction.id);
      handleClosePaymentDialog();
  }
  
  const currentEventForPayment = paymentTransaction ? eventsMap.get(paymentTransaction.eventId) : null;
  const eventForTicketDetails = ticketToView ? eventsMap.get(ticketToView.eventId) : null;

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Tiket Saya</CardTitle>
          <CardDescription>Berikut adalah daftar semua tiket yang telah Anda beli.</CardDescription>
        </CardHeader>
        <CardContent>
          {pendingTransactions.length > 0 && (
              <div className="mb-8">
                <h3 className="text-lg font-semibold mb-3">Menunggu Pembayaran</h3>
                 <div className="overflow-x-auto border rounded-lg dark:border-slate-800">
                    <Table>
                        <TableHeader>
                            <TableRow>
                            <TableHead></TableHead>
                            <TableHead>Nama Konser</TableHead>
                            <TableHead>Tanggal Pesan</TableHead>
                            <TableHead className="text-center">Jumlah</TableHead>
                            <TableHead className="text-right">Total Harga</TableHead>
                            <TableHead className="text-center">Status</TableHead>
                            <TableHead></TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {pendingTransactions.map(ticket => {
                                const event = eventsMap.get(ticket.eventId);
                                if (!event) return null;
                                return (
                                    <PendingTicketRow key={ticket.id} transaction={ticket} event={event} onContinuePayment={handleContinuePayment} />
                                );
                            })}
                        </TableBody>
                    </Table>
                 </div>
              </div>
          )}

          <h3 className="text-lg font-semibold mb-3">Riwayat Transaksi</h3>
          {userTransactions.length > 0 ? (
            <div className="overflow-x-auto border rounded-lg dark:border-slate-800">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead></TableHead>
                    <TableHead>Nama Konser</TableHead>
                    <TableHead>Tanggal Beli</TableHead>
                    <TableHead className="text-center">Jumlah</TableHead>
                    <TableHead className="text-right">Total Harga</TableHead>
                    <TableHead className="text-center">Status</TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {userTransactions.map(ticket => {
                    const event = eventsMap.get(ticket.eventId);
                    if (!event) return null;
                    const tier = event.ticketTiers.find(t => t.id === ticket.tierId);
                    return (
                      <TableRow key={ticket.id}>
                        <TableCell>
                            {event.image_url ? (
                                <img
                                  src={event.image_url.startsWith('http') ? event.image_url : `http://localhost:3002${event.image_url}`}
                                  alt={event.name}
                                  className="h-10 w-16 object-cover rounded-md bg-slate-200"
                                  onError={(e) => {
                                    e.currentTarget.style.display = 'none';
                                    e.currentTarget.nextElementSibling?.classList.remove('hidden');
                                  }}
                                />
                            ) : null}
                            <div className={`h-10 w-16 bg-slate-200 dark:bg-slate-700 rounded-md flex items-center justify-center ${event.image_url ? 'hidden' : ''}`}>
                                <TicketIcon className="h-5 w-5 text-slate-400" />
                            </div>
                        </TableCell>
                        <TableCell className="font-medium">
                            <div>{event.name} ({tier?.name || 'N/A'})</div>
                            <div className="text-xs text-slate-500 dark:text-slate-400">{new Date(event.date).toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</div>
                        </TableCell>
                        <TableCell>{new Date(ticket.purchaseDate).toLocaleDateString('id-ID', { year: 'numeric', month: 'short', day: 'numeric' })}</TableCell>
                        <TableCell className="text-center">{ticket.quantity}</TableCell>
                        <TableCell className="text-right">{new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(ticket.totalPrice)}</TableCell>
                        <TableCell className="text-center"><Badge variant={getStatusVariant(ticket.status)}>{ticket.status}</Badge></TableCell>
                        <TableCell className="text-right">
                           {ticket.status === 'Berhasil' && (
                             <Button variant="outline" size="sm" onClick={() => setTicketToView(ticket)}>
                               Lihat Tiket
                             </Button>
                           )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-12 border-2 border-dashed rounded-lg dark:border-slate-800">
              <TicketIcon className="mx-auto h-12 w-12 text-slate-400" />
              <h3 className="mt-2 text-lg font-medium text-slate-900 dark:text-slate-50">Anda belum memiliki riwayat transaksi</h3>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Mulai jelajahi konser dan dapatkan tiket pertama Anda!</p>
            </div>
          )}
        </CardContent>
      </Card>
      
      {/* Payment Dialog */}
      <Dialog isOpen={!!paymentTransaction} onClose={() => !isVerifyingPayment && handleClosePaymentDialog()}>
          {(() => {
                if (purchaseSuccess) {
                    return (
                        <div className="p-8 text-center">
                            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/50">
                            <TicketIcon className="h-6 w-6 text-green-600 dark:text-green-400" aria-hidden="true" />
                            </div>
                            <DialogTitle className="mt-4">Pembelian Berhasil!</DialogTitle>
                            <DialogDescription className="mt-4">Tiket Anda untuk "{currentEventForPayment?.name}" telah dikonfirmasi.</DialogDescription>
                            <DialogFooter className="mt-6 !justify-center">
                            <Button onClick={() => setPurchaseSuccess(false)}>Tutup</Button>
                            </DialogFooter>
                        </div>
                    );
                }

                if (paymentTransaction && currentEventForPayment) {
                    return (
                        <>
                            <DialogHeader>
                                <DialogTitle>Pembayaran Midtrans</DialogTitle>
                                <DialogDescription>
                                    Selesaikan pembayaran Anda untuk konser "{currentEventForPayment.name}".
                                </DialogDescription>
                            </DialogHeader>
                            <DialogContent>
                                <MidtransPayment
                                    transaction={paymentTransaction}
                                    eventName={currentEventForPayment.name}
                                    isVerifyingPayment={isVerifyingPayment}
                                    onTimeout={handleTimeout}
                                />
                            </DialogContent>
                            <DialogFooter>
                                <Button type="button" variant="outline" onClick={handleClosePaymentDialog} disabled={isVerifyingPayment}>
                                    Batal
                                </Button>
                                <Button type="button" onClick={handleConfirmPayment} disabled={isVerifyingPayment}>
                                    {isVerifyingPayment ? (
                                        <>
                                            <SpinnerIcon className="mr-2 h-4 w-4 animate-spin" />
                                            Memproses...
                                        </>
                                    ) : (
                                        'Saya Sudah Bayar'
                                    )}
                                </Button>
                            </DialogFooter>
                        </>
                    )
                }

                return null;
          })()}
      </Dialog>
      
      {/* Ticket Detail Dialog */}
      {ticketToView && eventForTicketDetails && (
        <TicketDetailDialog 
            transaction={ticketToView}
            event={eventForTicketDetails}
            isOpen={!!ticketToView}
            onClose={() => setTicketToView(null)}
        />
      )}
    </>
  );
};

export default MyTickets;