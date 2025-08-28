
import React, { useState } from 'react';
import { Event, Transaction, TicketTier } from '../types';
import Button from './ui/Button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from './ui/Card';
import Input from './ui/Input';
import Label from './ui/Label';
import { Badge } from './ui/Badge';
import { useTickets } from '../contexts/TicketContext';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from './ui/Dialog';
import { TicketIcon, SpinnerIcon, CalendarIcon, UsersIcon } from './ui/Icons';
import MidtransPayment from './MidtransPayment';
import SeatingChartDisplay from './ui/SeatingChartDisplay';

const ArrowLeftIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="m12 19-7-7 7-7"/>
        <path d="M19 12H5"/>
    </svg>
);

const MinusIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><line x1="5" y1="12" x2="19" y2="12" /></svg>
);

const PlusIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
);

interface EventDetailPageProps {
    event: Event;
    onBack: () => void;
}

const EventDetailPage: React.FC<EventDetailPageProps> = ({ event, onBack }) => {
    const [quantity, setQuantity] = useState(1);
    const { initiatePurchase, confirmPurchase, cancelTransaction } = useTickets();
    const [activeTransaction, setActiveTransaction] = useState<Transaction | null>(null);
    const [isVerifyingPayment, setIsVerifyingPayment] = useState(false);
    const [purchaseSuccess, setPurchaseSuccess] = useState(false);
    const [selectedTier, setSelectedTier] = useState<TicketTier | null>(null);
    
    const formatCurrency = (value: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(value);

    const handleSelectTier = (tier: TicketTier) => {
        const isTierSoldOut = tier.ticketsSold >= tier.totalTickets;
        if (isTierSoldOut) return;
        setQuantity(1);
        setPurchaseSuccess(false);
        setSelectedTier(tier);
    }

    const handleInitiatePurchase = async () => {
        if (!selectedTier || quantity <= 0) return;
        const newTransaction = await initiatePurchase(event, selectedTier, quantity);
        setActiveTransaction(newTransaction);
    };
    
    const handleCloseDialog = () => {
        setActiveTransaction(null);
        setSelectedTier(null);
        if (purchaseSuccess) {
            onBack();
        }
    };

    const handleConfirmPayment = async () => {
        if (!activeTransaction) return;
        setIsVerifyingPayment(true);
        try {
            await new Promise(resolve => setTimeout(resolve, 2500));
            await confirmPurchase(activeTransaction.id);
            setPurchaseSuccess(true);
            setActiveTransaction(null);
        } catch (error) {
            console.error("Purchase failed:", error);
        } finally {
            setIsVerifyingPayment(false);
        }
    };

    const handleTimeout = async () => {
        if (!activeTransaction) return;
        await cancelTransaction(activeTransaction.id);
        handleCloseDialog();
    }


    return (
        <>
            <div className="container mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-6">
                <Button variant="ghost" onClick={onBack} className="mb-6 -ml-4">
                    <ArrowLeftIcon className="h-4 w-4 mr-2" />
                    Kembali
                </Button>
                <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 md:gap-12">
                    {/* Left side: Image and Details */}
                    <div className="lg:col-span-3 space-y-8">
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
                           <div className="md:col-span-1">
                                <div className="aspect-w-16 aspect-h-9 bg-slate-100 dark:bg-slate-800 rounded-xl overflow-hidden shadow-lg">
                                    {event.image_url ? (
                                        <img
                                          src={event.image_url.startsWith('http') ? event.image_url : `http://localhost:3002${event.image_url}`}
                                          alt={event.name}
                                          className="w-full h-full object-cover"
                                          onError={(e) => {
                                            e.currentTarget.style.display = 'none';
                                            e.currentTarget.nextElementSibling?.classList.remove('hidden');
                                          }}
                                        />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center">
                                            <TicketIcon className="w-20 h-20 text-slate-400 dark:text-slate-600"/>
                                        </div>
                                    )}
                                </div>
                           </div>

                           <div className="md:col-span-1">
                               <div className="space-y-3">
                                    <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">{event.name}</h1>
                                    <p className="text-lg text-slate-600 dark:text-slate-300">oleh {event.artist}</p>
                                    <div className="flex items-center gap-2 pt-1">
                                        <Badge variant="secondary">{event.genre}</Badge>
                                        <Badge variant={event.status === 'Penjualan Aktif' ? 'success' : 'warning'}>{event.status}</Badge>
                                    </div>
                               </div>
                                <hr className="my-6 dark:border-slate-700" />
                                <div className="space-y-4 text-sm">
                                    <div className="flex items-center gap-3">
                                        <CalendarIcon className="w-5 h-5 text-slate-500"/>
                                        <span className="text-slate-700 dark:text-slate-300 font-medium">{new Date(event.date).toLocaleDateString('id-ID', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })}</span>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <UsersIcon className="w-5 h-5 text-slate-500"/>
                                        <span className="text-slate-700 dark:text-slate-300 font-medium">{event.organizer}</span>
                                    </div>
                                </div>
                           </div>
                       </div>
                        
                        <div className="pt-4 border-t dark:border-slate-700">
                            <h2 className="text-xl font-semibold mb-3">Deskripsi Konser</h2>
                            <p className="text-slate-600 dark:text-slate-400 leading-relaxed whitespace-pre-wrap">{event.description}</p>
                        </div>
                        
                        {/* Seating Chart Section */}
                        <div>
                            <h2 className="text-xl font-semibold mb-3 flex items-center gap-2">
                                <UsersIcon className="h-5 w-5" />
                                Denah Tempat Duduk
                            </h2>
                            {(event.seatMapUrl || event.seat_map_url) ? (
                                <SeatingChartDisplay
                                    seatMapUrl={event.seatMapUrl || event.seat_map_url || ''}
                                    eventName={event.name}
                                    venue={event.location}
                                />
                            ) : (
                                <div className="border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-lg p-8 text-center bg-slate-50 dark:bg-slate-800/50">
                                    <UsersIcon className="h-12 w-12 text-slate-400 mx-auto mb-3" />
                                    <p className="text-slate-600 dark:text-slate-400 font-medium">Denah tempat duduk tidak tersedia</p>
                                    <p className="text-sm text-slate-500 dark:text-slate-500 mt-1">
                                        Silakan hubungi penyelenggara untuk informasi tempat duduk
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Right side: Ticket Tiers Card */}
                    <div className="lg:col-span-2 lg:pt-2">
                        <Card className="sticky top-24 shadow-md">
                            <CardHeader>
                                <CardTitle>Pilih Tiket Anda</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                {event.ticketTiers.map(tier => {
                                    const isSoldOut = tier.ticketsSold >= tier.totalTickets;
                                    return (
                                        <div key={tier.id} className="border dark:border-slate-800 rounded-lg p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                                            <div>
                                                <p className="font-bold text-lg">{tier.name}</p>
                                                <p className="text-md text-blue-600 dark:text-blue-400 font-semibold">{formatCurrency(tier.price)}</p>
                                                {!isSoldOut && <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Sisa {tier.totalTickets - tier.ticketsSold} tiket</p>}
                                            </div>
                                            <Button onClick={() => handleSelectTier(tier)} disabled={isSoldOut} className="w-full mt-2 sm:w-auto sm:mt-0">
                                                {isSoldOut ? 'Habis' : 'Pesan'}
                                            </Button>
                                        </div>
                                    )
                                })}
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>

            {/* Purchase Dialog */}
            <Dialog isOpen={!!selectedTier} onClose={() => !isVerifyingPayment && handleCloseDialog()}>
                 {(() => {
                    if (purchaseSuccess) {
                        return (
                          <div className="p-8 text-center">
                            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/50">
                              <TicketIcon className="h-6 w-6 text-green-600 dark:text-green-400" aria-hidden="true" />
                            </div>
                            <DialogTitle className="mt-4">Pembelian Berhasil!</DialogTitle>
                            <DialogDescription className="mt-4">Tiket Anda untuk "{event.name}" ({selectedTier?.name}) telah dikonfirmasi.</DialogDescription>
                            <DialogFooter className="mt-6 !justify-center">
                              <Button onClick={handleCloseDialog}>Tutup</Button>
                            </DialogFooter>
                          </div>
                        );
                    }

                    if (activeTransaction) {
                         return (
                             <>
                                <DialogHeader><DialogTitle>Pembayaran Midtrans</DialogTitle><DialogDescription>Selesaikan pembayaran Anda.</DialogDescription></DialogHeader>
                                <DialogContent>
                                    <MidtransPayment transaction={activeTransaction} eventName={event.name} isVerifyingPayment={isVerifyingPayment} onTimeout={handleTimeout} />
                                </DialogContent>
                                <DialogFooter>
                                    <Button type="button" variant="outline" onClick={handleCloseDialog} disabled={isVerifyingPayment}>Batal</Button>
                                    <Button type="button" onClick={handleConfirmPayment} disabled={isVerifyingPayment}>
                                        {isVerifyingPayment ? <><SpinnerIcon className="mr-2 h-4 w-4 animate-spin" /> Memproses...</> : 'Saya Sudah Bayar'}
                                    </Button>
                                </DialogFooter>
                            </>
                         )
                    }

                    const ticketsRemaining = selectedTier ? selectedTier.totalTickets - selectedTier.ticketsSold : 0;
                    return (
                        <form onSubmit={(e) => { e.preventDefault(); handleInitiatePurchase(); }}>
                            <DialogHeader>
                                <DialogTitle>Konfirmasi Pesanan</DialogTitle>
                                <DialogDescription>Anda memesan tiket untuk kategori: <span className="font-bold text-slate-800 dark:text-slate-200">{selectedTier?.name}</span></DialogDescription>
                            </DialogHeader>
                            <DialogContent className="space-y-4">
                                <div className="grid grid-cols-2 gap-4 items-end">
                                    <div>
                                        <Label htmlFor="quantity">Jumlah</Label>
                                        <div className="flex items-center gap-1 mt-1">
                                            <Button type="button" variant="outline" size="icon" className="h-9 w-9" onClick={() => setQuantity(q => Math.max(1, q - 1))} disabled={quantity <= 1}><MinusIcon /></Button>
                                            <Input id="quantity" type="number" min="1" max={ticketsRemaining} value={quantity} className="h-9 w-16 text-center" onChange={(e) => setQuantity(Number(e.target.value))} />
                                            <Button type="button" variant="outline" size="icon" className="h-9 w-9" onClick={() => setQuantity(q => Math.min(ticketsRemaining, q + 1))} disabled={quantity >= ticketsRemaining}><PlusIcon /></Button>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <Label>Total Harga</Label>
                                        <p className="text-2xl font-bold mt-1">{formatCurrency((selectedTier?.price || 0) * quantity)}</p>
                                    </div>
                                </div>
                            </DialogContent>
                            <DialogFooter>
                                <Button type="button" variant="outline" onClick={() => setSelectedTier(null)}>Batal</Button>
                                <Button type="submit">Lanjutkan ke Pembayaran</Button>
                            </DialogFooter>
                        </form>
                    )
                 })()}
            </Dialog>
        </>
    );
};

export default EventDetailPage;
