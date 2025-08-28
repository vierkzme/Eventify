import React, { useMemo } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/Dialog';
import { Card, CardContent, CardHeader, CardTitle } from './ui/Card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/Table';
import { Event, Transaction } from '../types';
import { DollarSignIcon, TicketIcon, UsersIcon, LineChartIcon } from './ui/Icons';
import { useTickets } from '../contexts/TicketContext';
import { ResponsiveContainer, LineChart, XAxis, YAxis, Tooltip, Line } from 'recharts';

interface ConcertSalesReportProps {
  isOpen: boolean;
  onClose: () => void;
  event: Event;
}

const formatCurrency = (value: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(value);

const DailySalesTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="rounded-lg border bg-white/80 p-2 shadow-sm backdrop-blur-sm dark:border-slate-800/80 dark:bg-slate-900/80">
          <p className="text-sm font-bold">{new Date(label).toLocaleDateString('id-ID', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
          <p className="text-sm text-blue-600 dark:text-blue-400">Tiket Terjual: {payload[0].value.toLocaleString('id-ID')}</p>
        </div>
      );
    }
    return null;
};

const ConcertSalesReport: React.FC<ConcertSalesReportProps> = ({ isOpen, onClose, event }) => {
  const { transactions } = useTickets();

  const reportData = useMemo(() => {
    let totalRevenue = 0;
    let totalTicketsSold = 0;
    let totalCapacity = 0;

    (event.ticketTiers || []).forEach(tier => {
      // Ensure proper number conversion to avoid NaN
      const ticketsSold = Number(tier.ticketsSold) || 0;
      const price = Number(tier.price) || 0;
      const totalTickets = Number(tier.totalTickets) || 0;

      totalRevenue += ticketsSold * price;
      totalTicketsSold += ticketsSold;
      totalCapacity += totalTickets;
    });

    const occupancy = totalCapacity > 0 ? (totalTicketsSold / totalCapacity) * 100 : 0;

    return { totalRevenue, totalTicketsSold, occupancy, tierDetails: event.ticketTiers || [] };
  }, [event]);

  const dailySalesData = useMemo(() => {
    if (!event) return [];
    
    const salesByDate: { [key: string]: number } = {};

    transactions
        .filter(t => t.eventId === event.id && (t.status === 'Berhasil' || t.status === 'Telah Digunakan'))
        .forEach(t => {
            const date = new Date(t.purchaseDate).toISOString().split('T')[0];
            salesByDate[date] = (salesByDate[date] || 0) + t.quantity;
        });
    
    return Object.entries(salesByDate)
        .map(([date, ticketsSold]) => ({ date, ticketsSold }))
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [transactions, event]);

  return (
    <Dialog isOpen={isOpen} onClose={onClose} className="max-w-4xl">
      <DialogHeader>
        <DialogTitle>Laporan Penjualan: {event.name}</DialogTitle>
        <DialogDescription>Analitik terperinci untuk konser yang Anda selenggarakan.</DialogDescription>
      </DialogHeader>
      <DialogContent className="max-h-[80vh] overflow-y-auto">
        <div className="space-y-6 my-4">
            <div className="grid gap-4 md:grid-cols-3">
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Pendapatan</CardTitle>
                <DollarSignIcon className="h-4 w-4 text-slate-500 dark:text-slate-400" />
                </CardHeader>
                <CardContent>
                <div className="text-2xl font-bold">{formatCurrency(reportData.totalRevenue)}</div>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Tiket Terjual</CardTitle>
                <TicketIcon className="h-4 w-4 text-slate-500 dark:text-slate-400" />
                </CardHeader>
                <CardContent>
                <div className="text-2xl font-bold">{reportData.totalTicketsSold.toLocaleString('id-ID')}</div>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Okupansi</CardTitle>
                <UsersIcon className="h-4 w-4 text-slate-500 dark:text-slate-400" />
                </CardHeader>
                <CardContent>
                <div className="text-2xl font-bold">{reportData.occupancy.toFixed(1)}%</div>
                </CardContent>
            </Card>
            </div>
            
            <Card>
                <CardHeader>
                    <CardTitle>Tren Penjualan Harian</CardTitle>
                    <DialogDescription>Visualisasi jumlah tiket terjual setiap hari untuk konser ini.</DialogDescription>
                </CardHeader>
                <CardContent className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={dailySalesData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                      <XAxis dataKey="date" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(str) => new Date(str).toLocaleDateString('id-ID', {month: 'short', day: 'numeric'})} />
                      <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
                      <Tooltip content={<DailySalesTooltip />} />
                      <Line type="monotone" dataKey="ticketsSold" name="Tiket Terjual" stroke="#3b82f6" strokeWidth={2} dot={{ r: 4, strokeWidth: 2, fill: '#fff' }} activeDot={{ r: 6 }}/>
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
            </Card>

            <Card>
            <CardHeader>
                <CardTitle>Rincian per Kategori Tiket</CardTitle>
            </CardHeader>
            <CardContent>
                <Table>
                <TableHeader>
                    <TableRow>
                    <TableHead>Kategori</TableHead>
                    <TableHead className="text-right">Harga Satuan</TableHead>
                    <TableHead className="text-right">Terjual / Kapasitas</TableHead>
                    <TableHead className="text-right">Pendapatan</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {reportData.tierDetails.map(tier => (
                    <TableRow key={tier.id}>
                        <TableCell className="font-medium">{tier.name}</TableCell>
                        <TableCell className="text-right">{formatCurrency(tier.price)}</TableCell>
                        <TableCell className="text-right">{tier.ticketsSold.toLocaleString('id-ID')} / {tier.totalTickets.toLocaleString('id-ID')}</TableCell>
                        <TableCell className="text-right">{formatCurrency(tier.ticketsSold * tier.price)}</TableCell>
                    </TableRow>
                    ))}
                </TableBody>
                </Table>
            </CardContent>
            </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ConcertSalesReport;
