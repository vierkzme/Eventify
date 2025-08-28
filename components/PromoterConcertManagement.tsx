
import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/Card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/Table';
import { Badge } from './ui/Badge';
import Button from './ui/Button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from './ui/Dialog';
import { Event, TicketTier } from '../types';
import Label from './ui/Label';
import Input from './ui/Input';
import { useAuth } from '../contexts/AuthContext';
import { useTickets } from '../contexts/TicketContext';
import { eventsAPI } from '../services/api';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from './ui/DropdownMenu';
import { CalendarIcon, MoreHorizontalIcon } from './ui/Icons';
import ConcertSalesReport from './ConcertSalesReport';
import BuyerList from './BuyerList';
import TicketVerifier from './TicketVerifier';

const PromoterConcertManagement: React.FC = () => {
  const { user } = useAuth();
  const { events, loadEvents } = useTickets();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [isBuyersOpen, setIsBuyersOpen] = useState(false);
  const [isVerifierOpen, setIsVerifierOpen] = useState(false);
  
  const [currentEvent, setCurrentEvent] = useState<Partial<Event> | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [ticketTiers, setTicketTiers] = useState<Partial<TicketTier>[]>([]);

  const promoterEvents = useMemo(() => {
    return events.filter(event => event.organizer === user?.name);
  }, [events, user]);
  
  const handleAddNew = () => {
    setCurrentEvent({});
    setImagePreview(null);
    setTicketTiers([{ id: `new_${Date.now()}`, name: '', price: 0, totalTickets: 0, ticketsSold: 0 }]);
    setIsFormOpen(true);
  };
  
  const handleEdit = (event: Event) => {
    setCurrentEvent(event);
    setImagePreview(event.imageUrl || null);
    setTicketTiers(event.ticketTiers);
    setIsFormOpen(true);
  };

  const handleDelete = (event: Event) => {
    const totalSold = event.ticketTiers.reduce((sum, tier) => sum + tier.ticketsSold, 0);
    if (totalSold > 0) {
        alert("Tidak dapat menghapus konser yang sudah memiliki penjualan tiket.");
        return;
    }
    setCurrentEvent(event);
    setIsDeleteConfirmOpen(true);
  };

  const openReport = (event: Event) => {
    setCurrentEvent(event);
    setIsReportOpen(true);
  };

  const openBuyers = (event: Event) => {
    setCurrentEvent(event);
    setIsBuyersOpen(true);
  };
    
  const openVerifier = (event: Event) => {
    setCurrentEvent(event);
    setIsVerifierOpen(true);
  };
  
  const confirmDelete = async () => {
      if (!currentEvent || !currentEvent.id) return;

      try {
        // Delete event from backend
        await eventsAPI.delete(currentEvent.id);

        // Reload events from API to refresh the list
        await loadEvents();

        // Close dialog and reset state
        setIsDeleteConfirmOpen(false);
        setCurrentEvent(null);
      } catch (error: any) {
        alert('Error deleting event: ' + error.message);
      }
  }

  const handleTierChange = (index: number, field: keyof TicketTier, value: string | number) => {
    const newTiers = [...ticketTiers];
    (newTiers[index] as any)[field] = value;
    setTicketTiers(newTiers);
  };

  const addTier = () => {
    setTicketTiers([...ticketTiers, { id: `new_${Date.now()}`, name: '', price: 0, totalTickets: 0, ticketsSold: 0 }]);
  };

  const removeTier = (index: number) => {
    const newTiers = ticketTiers.filter((_, i) => i !== index);
    setTicketTiers(newTiers);
  };

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user) return;
    const formData = new FormData(e.currentTarget);
    const formDateValue = formData.get('date') as string;
    const date = formDateValue ? new Date(formDateValue).toISOString() : new Date().toISOString();

    const finalTiers: TicketTier[] = ticketTiers.map((tier, index) => ({
        id: tier.id && !tier.id.startsWith('new_') ? tier.id : `${currentEvent?.id || 'evt'}${Date.now()}-tier${index}`,
        name: formData.get(`tier-name-${index}`) as string,
        price: Number(formData.get(`tier-price-${index}`)),
        totalTickets: Number(formData.get(`tier-total-${index}`)),
        ticketsSold: tier.ticketsSold || 0,
    }));

    const eventData = {
        name: formData.get('name') as string,
        artist: formData.get('artist') as string,
        organizer: user.name, // Automatically set organizer
        date: date,
        location: formData.get('location') as string,
        description: formData.get('description') as string,
        genre: formData.get('genre') as Event['genre'],
        status: formData.get('status') as Event['status'],
        image_url: imagePreview || undefined,
        seat_map_url: formData.get('seatMapUrl') as string || undefined,
        ticketTiers: finalTiers,
    };

    try {
        if (currentEvent?.id) {
            await eventsAPI.update(currentEvent.id, eventData);
        } else {
            await eventsAPI.create(eventData);
        }

        // Reload events from API
        await loadEvents();

        setIsFormOpen(false);
        setCurrentEvent(null);
        setImagePreview(null);
        setTicketTiers([]);
    } catch (error: any) {
        alert('Error saving event: ' + error.message);
    }
  };

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      // Show preview immediately
      setImagePreview(URL.createObjectURL(file));

      try {
          // Upload the file to the server
          const formData = new FormData();
          formData.append('image', file);

          // Ambil token dari localStorage dengan key yang benar
          const token = localStorage.getItem('authToken');
          if (!token) {
              throw new Error('Token autentikasi tidak tersedia. Silakan login kembali.');
          }

          const response = await fetch('http://localhost:3002/api/events/upload-image', {
              method: 'POST',
              headers: {
                  'Authorization': `Bearer ${token}`,
              },
              body: formData,
          });

          if (!response.ok) {
              const errorData = await response.json().catch(() => ({ error: 'Error tidak diketahui' }));
              throw new Error(`Upload gagal (${response.status}): ${errorData.error || 'Error tidak diketahui'}`);
          }

          const result = await response.json();
          // Update preview dengan URL server
          setImagePreview(`http://localhost:3002${result.imageUrl}`);
          console.log('✅ Upload berhasil:', result.imageUrl);
      } catch (error) {
          console.error('Error upload gambar:', error);
          const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
          alert(`Gagal mengupload gambar: ${errorMessage}`);
          setImagePreview(null);
      }
  }
  
  const getStatusVariant = (status: Event['status']): 'success' | 'warning' | 'secondary' | 'destructive' => {
      switch(status) {
          case 'Penjualan Aktif': return 'success';
          case 'Akan Datang': return 'warning';
          case 'Selesai': return 'secondary';
          case 'Dibatalkan': return 'destructive';
          default: return 'secondary';
      }
  };

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Konser Saya</CardTitle>
              <CardDescription>Buat, kelola, dan pantau semua konser yang Anda selenggarakan.</CardDescription>
            </div>
            <Button onClick={handleAddNew}>Buat Konser Baru</Button>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Konser & Artis</TableHead>
                <TableHead>Tanggal</TableHead>
                <TableHead className="text-center">Tiket Terjual</TableHead>
                <TableHead className="text-center">Status</TableHead>
                <TableHead className="text-right"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {promoterEvents.map(event => {
                const totalSold = event.ticketTiers.reduce((sum, tier) => sum + tier.ticketsSold, 0);
                const totalAvailable = event.ticketTiers.reduce((sum, tier) => sum + tier.totalTickets, 0);
                return (
                  <TableRow key={event.id}>
                    <TableCell className="font-medium">{event.name} <br/><span className="text-sm text-slate-500 dark:text-slate-400">{event.artist}</span></TableCell>
                    <TableCell>{new Date(event.date).toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })}</TableCell>
                    <TableCell className="text-center">{`${totalSold.toLocaleString('id-ID')}/${totalAvailable.toLocaleString('id-ID')}`}</TableCell>
                    <TableCell className="text-center"><Badge variant={getStatusVariant(event.status)}>{event.status}</Badge></TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger>
                          <Button variant="ghost" size="icon"><MoreHorizontalIcon className="h-4 w-4" /></Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent>
                          <DropdownMenuItem onSelect={() => handleEdit(event)}>Ubah Konser</DropdownMenuItem>
                          <DropdownMenuItem onSelect={() => openReport(event)}>Laporan Penjualan</DropdownMenuItem>
                          <DropdownMenuItem onSelect={() => openBuyers(event)}>Lihat Pembeli</DropdownMenuItem>
                          <DropdownMenuItem onSelect={() => openVerifier(event)}>Verifikasi Tiket</DropdownMenuItem>
                          <DropdownMenuItem onSelect={() => handleDelete(event)} className="text-red-600 dark:text-red-500 hover:!bg-red-50 dark:hover:!bg-red-900/50">Hapus Konser</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      
      {/* Event Form Dialog */}
       <Dialog isOpen={isFormOpen} onClose={() => setIsFormOpen(false)} className="max-w-3xl">
         <form onSubmit={handleSave}>
            <DialogHeader>
                <DialogTitle>{currentEvent?.id ? 'Ubah Detail Konser' : 'Buat Konser Baru'}</DialogTitle>
                <DialogDescription>Isi formulir untuk {currentEvent?.id ? 'memperbarui' : 'membuat'} konser.</DialogDescription>
            </DialogHeader>
            <DialogContent className="grid gap-6 py-4 max-h-[70vh] overflow-y-auto pr-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2"><Label htmlFor="name">Nama Konser</Label><Input id="name" name="name" defaultValue={currentEvent?.name} required /></div>
                    <div className="space-y-2"><Label htmlFor="artist">Artis</Label><Input id="artist" name="artist" defaultValue={currentEvent?.artist} required /></div>
                </div>
                <div className="space-y-2"><Label htmlFor="location">Lokasi</Label><Input id="location" name="location" defaultValue={currentEvent?.location} required /></div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     <div className="space-y-2"><Label htmlFor="date">Tanggal & Waktu</Label><Input id="date" name="date" type="datetime-local" defaultValue={currentEvent?.date ? currentEvent.date.slice(0, 16) : ''} required /></div>
                     <div className="space-y-2"><Label htmlFor="genre">Genre</Label><select id="genre" name="genre" defaultValue={currentEvent?.genre || 'Pop'} className="h-10 w-full rounded-md border dark:border-slate-800 bg-white dark:bg-slate-950 px-3 py-2 text-sm" required><option>Pop</option><option>Rock</option><option>Jazz</option><option>Hip-hop</option><option>Elektronik</option><option>Lainnya</option></select></div>
                </div>
                <div className="space-y-2"><Label htmlFor="description">Deskripsi</Label><textarea id="description" name="description" defaultValue={currentEvent?.description} className="h-24 w-full rounded-md border dark:border-slate-800 bg-white dark:bg-slate-950 px-3 py-2 text-sm" required /></div>
                <div className="space-y-4"><Label>Kategori Tiket</Label><div className="space-y-3 rounded-md border p-4 dark:border-slate-800">{ticketTiers.map((tier, index) => (<div key={tier.id} className="grid grid-cols-12 gap-2 items-center"><Input name={`tier-name-${index}`} placeholder="Nama Kategori" defaultValue={tier.name} className="col-span-4" required /><Input name={`tier-price-${index}`} type="number" placeholder="Harga" defaultValue={tier.price} className="col-span-3" required /><Input name={`tier-total-${index}`} type="number" placeholder="Jumlah" defaultValue={tier.totalTickets} className="col-span-3" required /><div className="col-span-2 flex justify-end">{ticketTiers.length > 1 && (<Button type="button" variant="ghost" size="icon" onClick={() => removeTier(index)} className="text-red-500 h-8 w-8"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24"><path fill="currentColor" d="M19 6.41L17.59 5L12 10.59L6.41 5L5 6.41L10.59 12L5 17.59L6.41 19L12 13.41L17.59 19L19 17.59L13.41 12z"/></svg></Button>)}</div></div>))}<Button type="button" variant="outline" size="sm" onClick={addTier} className="mt-2">Tambah Kategori</Button></div></div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2"><Label htmlFor="status">Status</Label><select id="status" name="status" defaultValue={currentEvent?.status || 'Akan Datang'} className="h-10 w-full rounded-md border dark:border-slate-800 bg-white dark:bg-slate-950 px-3 py-2 text-sm" required><option>Akan Datang</option><option>Penjualan Aktif</option><option>Selesai</option><option>Dibatalkan</option></select></div>
                    <div className="space-y-2"><Label htmlFor="image">Gambar Banner</Label><Input id="image" name="image" type="file" accept="image/*" onChange={handleImageChange} className="file:text-slate-500"/>{imagePreview && (<div className="mt-2 relative"><img src={imagePreview} alt="Pratinjau" className="h-24 w-full object-cover rounded-md" /><Button type="button" variant="destructive" size="icon" className="absolute top-1 right-1 h-6 w-6" onClick={() => setImagePreview(null)}><svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24"><path fill="currentColor" d="M19 6.41L17.59 5L12 10.59L6.41 5L5 6.41L10.59 12L5 17.59L6.41 19L12 13.41L17.59 19L19 17.59L13.41 12z"/></svg></Button></div>)}</div>
                </div>
                 <div className="space-y-2">
                     <Label htmlFor="seatMapUrl">URL Denah Tempat Duduk (Opsional)</Label>
                     <Input
                         id="seatMapUrl"
                         name="seatMapUrl"
                         defaultValue={currentEvent?.seatMapUrl}
                         placeholder="https://example.com/venue-layout.jpg"
                         type="url"
                     />
                     <p className="text-xs text-slate-500 dark:text-slate-400">
                         Masukkan URL gambar denah tempat duduk venue. Format yang didukung: JPG, PNG, PDF.
                         Ini akan membantu pelanggan memilih tempat duduk yang diinginkan.
                     </p>
                 </div>
            </DialogContent>
            <DialogFooter><Button type="button" variant="outline" onClick={() => setIsFormOpen(false)}>Batal</Button><Button type="submit">Simpan</Button></DialogFooter>
         </form>
       </Dialog>

      {/* Other Dialogs */}
      <Dialog isOpen={isDeleteConfirmOpen} onClose={() => setIsDeleteConfirmOpen(false)}>
            <DialogHeader><DialogTitle>Konfirmasi Penghapusan</DialogTitle><DialogDescription>Anda yakin ingin menghapus konser "{currentEvent?.name}"? Tindakan ini tidak dapat diurungkan.</DialogDescription></DialogHeader>
            <DialogFooter><Button variant="outline" onClick={() => setIsDeleteConfirmOpen(false)}>Batal</Button><Button variant="destructive" onClick={confirmDelete}>Ya, Hapus</Button></DialogFooter>
      </Dialog>
      
      {currentEvent && <ConcertSalesReport isOpen={isReportOpen} onClose={() => setIsReportOpen(false)} event={currentEvent as Event} />}
      {currentEvent && <BuyerList isOpen={isBuyersOpen} onClose={() => setIsBuyersOpen(false)} eventId={currentEvent.id!} />}
      {currentEvent && <TicketVerifier isOpen={isVerifierOpen} onClose={() => setIsVerifierOpen(false)} event={currentEvent as Event} />}
    </>
  );
};

export default PromoterConcertManagement;
