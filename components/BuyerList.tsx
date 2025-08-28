
import React, { useMemo } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/Dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/Table';
import { Event, Transaction, User } from '../types';
import { useTickets } from '../contexts/TicketContext';
import { useAuth } from '../contexts/AuthContext';

interface BuyerListProps {
  isOpen: boolean;
  onClose: () => void;
  eventId: string;
}

const BuyerList: React.FC<BuyerListProps> = ({ isOpen, onClose, eventId }) => {
  const { transactions, events } = useTickets();
  const { users } = useAuth();

  const eventTransactions = useMemo(() => {
    return transactions.filter(t => t.eventId === eventId && t.status === 'Berhasil');
  }, [transactions, eventId]);

  const usersMap = useMemo(() => {
    return new Map(users.map(u => [u.id, u]));
  }, [users]);
  
  const currentEvent = events.find(e => e.id === eventId);
  const tiersMap = useMemo(() => {
      if (!currentEvent) return new Map();
      return new Map(currentEvent.ticketTiers.map(t => [t.id, t]));
  },[currentEvent]);


  return (
    <Dialog isOpen={isOpen} onClose={onClose} className="max-w-6xl">
      <DialogHeader>
        <DialogTitle>Daftar Pembeli Tiket</DialogTitle>
        <DialogDescription>Berikut adalah daftar semua pembeli yang transaksinya berhasil untuk konser ini.</DialogDescription>
      </DialogHeader>
      <DialogContent className="max-h-[70vh] overflow-y-auto">
        <div className="border rounded-lg">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nama Pembeli</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Kategori Tiket</TableHead>
                <TableHead className="text-center">Jumlah</TableHead>
                <TableHead>Total Bayar</TableHead>
                <TableHead>Tanggal Beli</TableHead>
                <TableHead>ID Transaksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {eventTransactions.length > 0 ? (
                eventTransactions.map(transaction => {
                  const user = usersMap.get(transaction.userId);
                  const tier = tiersMap.get(transaction.tierId);
                  const formatCurrency = (value: number) => new Intl.NumberFormat('id-ID', {
                    style: 'currency',
                    currency: 'IDR',
                    minimumFractionDigits: 0
                  }).format(value);

                  return (
                    <TableRow key={transaction.id}>
                      <TableCell className="font-medium">{user?.name || 'Pengguna Dihapus'}</TableCell>
                      <TableCell className="text-sm text-slate-600">{user?.email || 'Email tidak tersedia'}</TableCell>
                      <TableCell>{tier?.name || 'Kategori Dihapus'}</TableCell>
                      <TableCell className="text-center">{transaction.quantity}</TableCell>
                      <TableCell className="font-medium">{formatCurrency(transaction.totalPrice)}</TableCell>
                      <TableCell>{new Date(transaction.purchaseDate).toLocaleDateString('id-ID', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}</TableCell>
                      <TableCell className="text-xs text-slate-500 font-mono">{transaction.id}</TableCell>
                    </TableRow>
                  );
                })
              ) : (
                <TableRow>
                  <TableCell colSpan={7} className="text-center h-24">Belum ada pembeli.</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default BuyerList;
