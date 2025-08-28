
import React, { useState, useMemo, useRef, useLayoutEffect } from 'react';
import { motion } from 'framer-motion';
import { Event, Transaction, TicketTier } from '../types';
import { useTickets } from '../contexts/TicketContext';
import Input from './ui/Input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/Card';
import Button from './ui/Button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from './ui/Dialog';
import Label from './ui/Label';
import Select from './ui/Select';
import { SearchIcon, CalendarIcon, TicketIcon, SpinnerIcon } from './ui/Icons';
import { Badge } from './ui/Badge';
import MidtransPayment from './MidtransPayment';

interface EventBrowseProps {
  onViewDetails: (event: Event) => void;
}

const MinusIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><line x1="5" y1="12" x2="19" y2="12" /></svg>
);

const PlusIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
);


const EventBrowse: React.FC<EventBrowseProps> = ({ onViewDetails }) => {
  const { events, initiatePurchase } = useTickets();
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('date-desc');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [locationFilter, setLocationFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');
  const [priceFilter, setPriceFilter] = useState('all');

  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [selectedTier, setSelectedTier] = useState<TicketTier | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [activeTransaction, setActiveTransaction] = useState<Transaction | null>(null);

  const [purchaseSuccess, setPurchaseSuccess] = useState(false);
  const [isVerifyingPayment, setIsVerifyingPayment] = useState(false);

  const { confirmPurchase, cancelTransaction } = useTickets();
  
  const uniqueCategories = useMemo(() => [...new Set(events.map(event => event.genre))], [events]);
  const uniqueLocations = useMemo(() => [...new Set(events.map(event => event.location))], [events]);


  const getStatusVariant = (status: Event['status']): 'success' | 'warning' | 'secondary' | 'destructive' => {
      switch(status) {
          case 'Penjualan Aktif': return 'success';
          case 'Akan Datang': return 'warning';
          case 'Selesai': return 'secondary';
          case 'Dibatalkan': return 'destructive';
          default: return 'secondary';
      }
  };


  const filteredAndSortedEvents = useMemo(() => {
    let filtered = events.filter(event =>
        (event.status === 'Penjualan Aktif' || event.status === 'Akan Datang')
    );

    if (searchQuery) {
        const lowercasedQuery = searchQuery.toLowerCase();
        filtered = filtered.filter(event => 
            event.name.toLowerCase().includes(lowercasedQuery) ||
            event.artist.toLowerCase().includes(lowercasedQuery)
        );
    }
    
    if (categoryFilter !== 'all') {
        filtered = filtered.filter(event => event.genre === categoryFilter);
    }

    if (locationFilter !== 'all') {
        filtered = filtered.filter(event => event.location === locationFilter);
    }

    if (dateFilter !== 'all') {
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

        filtered = filtered.filter(event => {
            const eventDate = new Date(event.date);
            eventDate.setHours(0,0,0,0);
            
            switch (dateFilter) {
                case 'today':
                    return eventDate.getTime() === today.getTime();
                case 'this-weekend':
                    const upcomingSaturday = new Date(today);
                    upcomingSaturday.setDate(today.getDate() + (6 - today.getDay() + 7) % 7);
                    const upcomingSunday = new Date(upcomingSaturday);
                    upcomingSunday.setDate(upcomingSaturday.getDate() + 1);
                    return eventDate.getTime() === upcomingSaturday.getTime() || eventDate.getTime() === upcomingSunday.getTime();
                case 'this-month':
                    return eventDate.getFullYear() === today.getFullYear() && eventDate.getMonth() === today.getMonth();
                default:
                    return true;
            }
        });
    }

     if (priceFilter !== 'all') {
        filtered = filtered.filter(event => {
            if (!event.ticketTiers || event.ticketTiers.length === 0) return false;
            const minPrice = Math.min(...event.ticketTiers.map(t => t.price));
            
            switch (priceFilter) {
                case '0-250k': return minPrice <= 250000;
                case '250k-500k': return minPrice > 250000 && minPrice <= 500000;
                case '500k-1M': return minPrice > 500000 && minPrice <= 1000000;
                case '>1M': return minPrice > 1000000;
                default: return true;
            }
        });
    }
    
    filtered.sort((a, b) => {
        const minPriceA = Math.min(...a.ticketTiers.map(t => t.price));
        const minPriceB = Math.min(...b.ticketTiers.map(t => t.price));
        switch (sortBy) {
            case 'date-asc': return new Date(a.date).getTime() - new Date(b.date).getTime();
            case 'price-asc': return minPriceA - minPriceB;
            case 'price-desc': return minPriceB - minPriceA;
            case 'date-desc': default: return new Date(b.date).getTime() - new Date(a.date).getTime();
        }
    });

    return filtered;
  }, [searchQuery, sortBy, categoryFilter, locationFilter, dateFilter, priceFilter, events]);

  const handleSelectEvent = (event: Event) => {
    setSelectedEvent(event);
    setSelectedTier(null);
    setQuantity(1);
    setPurchaseSuccess(false);
    setActiveTransaction(null);
    setIsVerifyingPayment(false);
  };
  
  const handleCloseDialog = () => {
    setSelectedEvent(null);
    setActiveTransaction(null);
  }

  const handleInitiatePurchase = async () => {
    if (!selectedEvent || !selectedTier) return;
    const newTransaction = await initiatePurchase(selectedEvent, selectedTier, quantity);
    setActiveTransaction(newTransaction);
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

  const formatCurrency = (value: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(value);

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <div className="relative w-full md:max-w-sm">
            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
            <Input 
              placeholder="Cari konser atau artis..."
              className="pl-10 w-full"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Cari Konser"
            />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
             <div className="space-y-1">
                <Label htmlFor="category-filter" className="text-sm font-normal">Genre</Label>
                <Select id="category-filter" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
                    <option value="all">Semua</option>
                    {uniqueCategories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                </Select>
            </div>
             <div className="space-y-1">
                <Label htmlFor="location-filter" className="text-sm font-normal">Lokasi</Label>
                <Select id="location-filter" value={locationFilter} onChange={(e) => setLocationFilter(e.target.value)}>
                    <option value="all">Semua</option>
                    {uniqueLocations.map(loc => <option key={loc} value={loc}>{loc}</option>)}
                </Select>
            </div>
             <div className="space-y-1">
                <Label htmlFor="date-filter" className="text-sm font-normal">Tanggal</Label>
                <Select id="date-filter" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)}>
                    <option value="all">Semua</option>
                    <option value="today">Hari Ini</option>
                    <option value="this-weekend">Akhir Pekan Ini</option>
                    <option value="this-month">Bulan Ini</option>
                </Select>
            </div>
             <div className="space-y-1">
                <Label htmlFor="price-filter" className="text-sm font-normal">Harga</Label>
                <Select id="price-filter" value={priceFilter} onChange={(e) => setPriceFilter(e.target.value)}>
                    <option value="all">Semua</option>
                    <option value="0-250k">Di Bawah Rp250rb</option>
                    <option value="250k-500k">Rp250rb - Rp500rb</option>
                    <option value="500k-1M">Rp500rb - Rp1jt</option>
                    <option value=">1M">Di Atas Rp1jt</option>
                </Select>
            </div>
             <div className="space-y-1">
                <Label htmlFor="sort" className="text-sm font-normal">Urutkan</Label>
                <Select id="sort" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                    <option value="date-desc">Terbaru</option>
                    <option value="date-asc">Terlama</option>
                    <option value="price-asc">Harga: Rendah ke Tinggi</option>
                    <option value="price-desc">Harga: Tinggi ke Rendah</option>
                </Select>
            </div>
        </div>
      </div>


      {filteredAndSortedEvents.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredAndSortedEvents.map((event, index) => {
            const isSoldOut = event.ticketTiers.every(t => t.ticketsSold >= t.totalTickets);
            const minPrice = event.ticketTiers.length > 0 ? Math.min(...event.ticketTiers.map(t => t.price)) : 0;
            return (
              <motion.div
                key={event.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
              >
                <Card className="group h-full flex flex-col overflow-hidden hover:shadow-lg transition-shadow duration-300 dark:hover:bg-slate-800/50">
                  <div className="relative h-40 bg-slate-200 dark:bg-slate-700 flex items-center justify-center overflow-hidden">
                      {event.image_url ? (
                          <img
                            src={event.image_url.startsWith('http') ? event.image_url : `http://localhost:3002${event.image_url}`}
                            alt={event.name}
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                              e.currentTarget.nextElementSibling?.classList.remove('hidden');
                            }}
                          />
                      ) : null}
                      {!event.image_url && (
                          <CalendarIcon className="w-16 h-16 text-slate-400 dark:text-slate-500"/>
                      )}
                      <div className={`${event.image_url ? 'hidden' : ''} w-16 h-16 text-slate-400 dark:text-slate-500 flex items-center justify-center`}>
                          <CalendarIcon className="w-16 h-16"/>
                      </div>
                      {isSoldOut && (
                        <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                            <Badge variant="destructive" className="text-sm px-4 py-1">Habis Terjual</Badge>
                        </div>
                      )}
                  </div>
                  <CardHeader>
                    <div className="flex justify-between items-start gap-2">
                        <CardTitle className="text-lg line-clamp-2">{event.name}</CardTitle>
                        <Badge variant={getStatusVariant(event.status)} className="flex-shrink-0">{event.status}</Badge>
                    </div>
                    <CardDescription>{event.artist}</CardDescription>
                  </CardHeader>
                  <CardContent className="flex-grow space-y-2 text-sm text-slate-600 dark:text-slate-400">
                      <p>{new Date(event.date).toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                      <p className="font-semibold text-base text-slate-800 dark:text-slate-200">
                        {isSoldOut ? 'Harga tidak tersedia' : `Mulai dari ${formatCurrency(minPrice)}`}
                      </p>
                  </CardContent>
                  <div className="p-6 pt-0 flex items-center gap-2">
                      <Button variant="outline" className="w-full" onClick={() => onViewDetails(event)} aria-label={`Lihat Detail ${event.name}`}>
                          Detail
                      </Button>
                      <Button className="w-full" disabled={isSoldOut} onClick={() => handleSelectEvent(event)} aria-label={isSoldOut ? 'Tiket Habis Terjual' : `Beli tiket ${event.name}`}>
                        {isSoldOut ? 'Habis' : 'Beli'}
                      </Button>
                  </div>
                </Card>
              </motion.div>
            )
          })}
        </div>
      ) : (
          <div className="text-center py-20">
              <SearchIcon className="mx-auto h-12 w-12 text-slate-400" />
              <h3 className="mt-2 text-lg font-medium text-slate-900 dark:text-slate-50">Tidak ada konser ditemukan</h3>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Coba kata kunci lain atau ubah filter Anda.</p>
          </div>
      )}

      {/* Purchase Dialog */}
      <Dialog isOpen={!!selectedEvent} onClose={() => !isVerifyingPayment && handleCloseDialog()}>
        {(() => {
          if (purchaseSuccess) {
            return (
              <div className="p-8 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/50">
                  <TicketIcon className="h-6 w-6 text-green-600 dark:text-green-400" aria-hidden="true" />
                </div>
                <DialogTitle className="mt-4">Pembelian Berhasil!</DialogTitle>
                <DialogDescription className="mt-4">Tiket Anda untuk "{selectedEvent?.name}" telah dikonfirmasi. Anda dapat melihatnya di halaman "Tiket Saya".</DialogDescription>
                <DialogFooter className="mt-6 !justify-center">
                  <Button onClick={handleCloseDialog}>Tutup</Button>
                </DialogFooter>
              </div>
            );
          }

          if (activeTransaction) {
            return (
                 <>
                    <DialogHeader>
                        <DialogTitle>Pembayaran Midtrans</DialogTitle>
                        <DialogDescription>
                            Selesaikan pembayaran Anda melalui Midtrans.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogContent>
                         <MidtransPayment
                            transaction={activeTransaction}
                            eventName={selectedEvent?.name || ''}
                            isVerifyingPayment={isVerifyingPayment}
                            onTimeout={handleTimeout}
                        />
                    </DialogContent>
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={handleCloseDialog} disabled={isVerifyingPayment}>
                            Kembali
                        </Button>
                        <Button type="button" onClick={handleConfirmPayment} disabled={isVerifyingPayment}>
                            {isVerifyingPayment ? <><SpinnerIcon className="mr-2 h-4 w-4 animate-spin" /> Memproses...</> : 'Saya Sudah Bayar'}
                        </Button>
                    </DialogFooter>
                </>
            );
          }
          
          const ticketsRemaining = selectedTier ? selectedTier.totalTickets - selectedTier.ticketsSold : 0;

          return (
            <form onSubmit={(e) => { e.preventDefault(); handleInitiatePurchase(); }}>
              <DialogHeader>
                <DialogTitle>{selectedEvent?.name}</DialogTitle>
                <DialogDescription>Pilih kategori tiket yang Anda inginkan.</DialogDescription>
              </DialogHeader>
              <DialogContent className="space-y-4">
                <div className="space-y-2">
                    <Label>Pilih Kategori Tiket</Label>
                    <div className="space-y-2">
                        {selectedEvent?.ticketTiers.map(tier => {
                            const isTierSoldOut = tier.ticketsSold >= tier.totalTickets;
                            return (
                                <div key={tier.id} onClick={() => !isTierSoldOut && setSelectedTier(tier)} className={`flex justify-between items-center p-3 rounded-lg border-2 transition-all ${selectedTier?.id === tier.id ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' : 'dark:border-slate-700'} ${isTierSoldOut ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:border-blue-400'}`}>
                                    <div>
                                        <p className="font-semibold">{tier.name}</p>
                                        <p className="text-sm text-slate-600 dark:text-slate-400">{formatCurrency(tier.price)}</p>
                                    </div>
                                    {isTierSoldOut ? <Badge variant="destructive">Habis</Badge> : <p className="text-xs text-slate-500">Tersedia: {tier.totalTickets - tier.ticketsSold}</p>}
                                </div>
                            )
                        })}
                    </div>
                </div>

                {selectedTier && (
                    <div className="grid grid-cols-2 gap-4 items-start pt-4 border-t dark:border-slate-800">
                      <div>
                        <Label htmlFor="quantity">Jumlah Tiket</Label>
                        <div className="flex items-center gap-1 mt-1">
                            <Button type="button" variant="outline" size="icon" className="h-9 w-9" onClick={() => setQuantity(q => Math.max(1, q - 1))} disabled={quantity <= 1}>
                                <MinusIcon />
                            </Button>
                            <Input id="quantity" type="number" min="1" max={ticketsRemaining} value={quantity} className="h-9 w-16 text-center"
                              onChange={(e) => {
                                const val = Number(e.target.value);
                                if (val > 0 && val <= ticketsRemaining) setQuantity(val);
                                else if (val > ticketsRemaining) setQuantity(ticketsRemaining);
                                else setQuantity(1);
                              }}
                            />
                            <Button type="button" variant="outline" size="icon" className="h-9 w-9" onClick={() => setQuantity(q => Math.min(ticketsRemaining, q + 1))} disabled={quantity >= ticketsRemaining}>
                                <PlusIcon />
                            </Button>
                        </div>
                      </div>
                      <div className="text-right">
                        <Label>Total Harga</Label>
                        <p className="text-2xl font-bold mt-1">{formatCurrency((selectedTier.price || 0) * quantity)}</p>
                      </div>
                    </div>
                )}
              </DialogContent>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={handleCloseDialog}>Batal</Button>
                <Button type="submit" disabled={!selectedTier || quantity < 1 || quantity > ticketsRemaining}>
                  Lanjutkan ke Pembayaran
                </Button>
              </DialogFooter>
            </form>
          );
        })()}
      </Dialog>
    </div>
  );
};

export default EventBrowse;
