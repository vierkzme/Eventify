
import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/Card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/Table';
import { Badge } from './ui/Badge';
import Input from './ui/Input';
import Select from './ui/Select';
import Label from './ui/Label';
import Button from './ui/Button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from './ui/Dialog';

import { Event, Transaction, User } from '../types';
import { SearchIcon } from './ui/Icons';
import { useTickets } from '../contexts/TicketContext';
import { useAuth } from '../contexts/AuthContext';

const TicketManagement: React.FC = () => {
  const { transactions, events, adminCancelTicket } = useTickets();
  const { users } = useAuth();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [ticketToCancel, setTicketToCancel] = useState<Transaction | null>(null);

  // Create maps for efficient lookups
  const eventsMap = useMemo(() => new Map(events.map(event => [event.id, event])), [events]);
  const usersMap = useMemo(() => new Map(users.map(user => [user.id, user])), [users]);

  const filteredTransactions = useMemo(() => {
    let filtered = [...transactions];

    if (statusFilter !== 'all') {
      filtered = filtered.filter(t => t.status === statusFilter);
    }

    if (searchQuery) {
      const lowercasedQuery = searchQuery.toLowerCase();
      filtered = filtered.filter(t => {
        const user = usersMap.get(t.userId);
        const event = eventsMap.get(t.eventId);
        
        const buyerNameMatch = user?.name.toLowerCase().includes(lowercasedQuery);
        const eventNameMatch = event?.name.toLowerCase().includes(lowercasedQuery);
        const transactionIdMatch = t.id.toLowerCase().includes(lowercasedQuery);

        return buyerNameMatch || eventNameMatch || transactionIdMatch;
      });
    }

    return filtered.sort((a,b) => new Date(b.purchaseDate).getTime() - new Date(a.purchaseDate).getTime());
  }, [transactions, statusFilter, searchQuery, usersMap, eventsMap]);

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

  const handleConfirmCancel = async () => {
    if (!ticketToCancel) return;
    try {
      await adminCancelTicket(ticketToCancel.id);
    } catch (error) {
      console.error("Failed to cancel ticket:", error);
      // In a real application, you might show a toast notification here.
    } finally {
      setTicketToCancel(null);
    }
  };

  const formatCurrency = (value: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(value);
  const buyerForDialog = ticketToCancel ? usersMap.get(ticketToCancel.userId) : null;
  const eventForDialog = ticketToCancel ? eventsMap.get(ticketToCancel.eventId) : null;


  return (
    <>
        <Card>
          <CardHeader>
            <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <CardTitle>Manajemen Tiket</CardTitle>
                  <CardDescription>Lihat dan kelola semua tiket yang terjual di platform.</CardDescription>
                </div>
                <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
                    <div className="relative w-full sm:w-64">
                        <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <Input 
                            placeholder="Cari (ID, Konser, Pembeli)..."
                            className="pl-9 w-full"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            aria-label="Cari Transaksi"
                        />
                    </div>
                     <div className="flex items-center gap-2">
                        <Label htmlFor="status-filter" className="flex-shrink-0 text-sm">Status:</Label>
                        <Select
                            id="status-filter"
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="w-full sm:w-auto"
                        >
                            <option value="all">Semua</option>
                            <option value="Berhasil">Berhasil</option>
                            <option value="Telah Digunakan">Telah Digunakan</option>
                            <option value="Tertunda">Tertunda</option>
                            <option value="Gagal">Gagal</option>
                            <option value="Dibatalkan">Dibatalkan</option>
                        </Select>
                    </div>
                </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto border rounded-lg dark:border-slate-800">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>ID Transaksi</TableHead>
                      <TableHead>Konser</TableHead>
                      <TableHead>Pembeli</TableHead>
                      <TableHead>Kategori</TableHead>
                      <TableHead>Tanggal Beli</TableHead>
                      <TableHead className="text-right">Total Harga</TableHead>
                      <TableHead className="text-center">Status</TableHead>
                      <TableHead className="text-right">Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredTransactions.length > 0 ? (
                      filteredTransactions.map(transaction => {
                        const event = eventsMap.get(transaction.eventId);
                        const user = usersMap.get(transaction.userId);
                        const tier = event?.ticketTiers.find(t => t.id === transaction.tierId);

                        return (
                          <TableRow key={transaction.id}>
                            <TableCell className="font-mono text-xs">{transaction.id}</TableCell>
                            <TableCell className="font-medium">{event?.name || 'Konser Dihapus'}</TableCell>
                            <TableCell>{user?.name || 'Pengguna Dihapus'}</TableCell>
                            <TableCell>{tier?.name || 'Kategori Dihapus'}</TableCell>
                            <TableCell>{new Date(transaction.purchaseDate).toLocaleDateString('id-ID', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</TableCell>
                            <TableCell className="text-right">{formatCurrency(transaction.totalPrice)}</TableCell>
                            <TableCell className="text-center">
                                <Badge variant={getStatusVariant(transaction.status)}>{transaction.status}</Badge>
                            </TableCell>
                            <TableCell className="text-right">
                                {(transaction.status === 'Berhasil' || transaction.status === 'Telah Digunakan') && (
                                    <Button
                                        variant="destructive"
                                        size="sm"
                                        onClick={() => setTicketToCancel(transaction)}
                                    >
                                        Batalkan
                                    </Button>
                                )}
                            </TableCell>
                          </TableRow>
                        );
                      })
                    ) : (
                      <TableRow>
                        <TableCell colSpan={8} className="h-24 text-center">
                          Tidak ada tiket ditemukan. Coba ubah filter Anda.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
            </div>
          </CardContent>
        </Card>

        {/* Cancel Confirmation Dialog */}
        <Dialog isOpen={!!ticketToCancel} onClose={() => setTicketToCancel(null)}>
            <DialogHeader>
                <DialogTitle>Konfirmasi Pembatalan Tiket</DialogTitle>
                <DialogDescription>
                    Apakah Anda yakin ingin membatalkan tiket ini? Tindakan ini akan mengembalikan tiket ke stok dan tidak dapat diurungkan.
                </DialogDescription>
            </DialogHeader>
            {ticketToCancel && (
                <DialogContent>
                    <div className="space-y-2 text-sm">
                        <p><strong>ID Transaksi:</strong> <span className="font-mono">{ticketToCancel.id}</span></p>
                        <p><strong>Pembeli:</strong> {buyerForDialog?.name || 'N/A'}</p>
                        <p><strong>Konser:</strong> {eventForDialog?.name || 'N/A'}</p>
                        <p><strong>Total:</strong> {formatCurrency(ticketToCancel.totalPrice)}</p>
                    </div>
                </DialogContent>
            )}
            <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setTicketToCancel(null)}>Tidak</Button>
                <Button type="button" variant="destructive" onClick={handleConfirmCancel}>Ya, Batalkan Tiket</Button>
            </DialogFooter>
       </Dialog>
    </>
  );
};

export default TicketManagement;
