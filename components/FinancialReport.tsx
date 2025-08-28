
import React, { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/Card';
import { ResponsiveContainer, BarChart, XAxis, YAxis, Tooltip, Legend, Bar, PieChart, Pie, Cell } from 'recharts';
import { Event, Transaction } from '../types';
import { useTickets } from '../contexts/TicketContext';
import { DollarSignIcon, CalendarIcon, TicketIcon } from './ui/Icons';

const formatCurrency = (value: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(value);
const formatNumber = (value: number) => value.toLocaleString('id-ID');

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-lg border bg-white/80 p-2 shadow-sm backdrop-blur-sm dark:border-slate-800/80 dark:bg-slate-900/80">
        <div className="grid grid-cols-2 gap-2">
          <div className="flex flex-col space-y-1">
            <span className="text-[0.70rem] uppercase text-slate-500 dark:text-slate-400">
              {label}
            </span>
            <span className="font-bold text-slate-950 dark:text-slate-50">
              {formatCurrency(payload[0].value)}
            </span>
          </div>
        </div>
      </div>
    );
  }
  return null;
};

const FinancialReport: React.FC = () => {
    const { events, transactions } = useTickets();

    const { totalRevenue, totalTicketsSold, totalConcerts, revenueByGenre, monthlyRevenue } = useMemo(() => {
        let revenue = 0;
        let tickets = 0;
        const genreRevenue: { [key: string]: number } = {};
        const monthlyData: { [key: string]: number } = {};

        // Validate data availability
        if (!Array.isArray(transactions) || !Array.isArray(events)) {
            console.warn('Financial Report: Invalid data - transactions or events not available');
            return {
                totalRevenue: 0,
                totalTicketsSold: 0,
                totalConcerts: 0,
                revenueByGenre: [],
                monthlyRevenue: []
            };
        }

        // Calculate from actual transactions (using mapped field names)
        transactions.forEach(transaction => {
            if (transaction.status === 'Berhasil' || transaction.status === 'Telah Digunakan') {
                // Ensure proper number conversion to avoid NaN
                const totalPrice = Number(transaction.totalPrice) || 0;
                const quantity = Number(transaction.quantity) || 0;

                revenue += totalPrice;
                tickets += quantity;

                // Find event for genre data
                const event = events.find(e => e.id === transaction.eventId);
                if (event) {
                    genreRevenue[event.genre] = (genreRevenue[event.genre] || 0) + totalPrice;
                }

                // Monthly revenue
                const month = new Date(transaction.purchaseDate).toLocaleDateString('id-ID', { year: 'numeric', month: 'long' });
                monthlyData[month] = (monthlyData[month] || 0) + totalPrice;
            }
        });

        // Convert to chart format
        const revenueByGenreArray = Object.entries(genreRevenue).map(([name, value]) => ({ name, value }));
        const monthlyRevenueArray = Object.entries(monthlyData).map(([month, revenue]) => ({ month, revenue }));

        return {
            totalRevenue: revenue,
            totalTicketsSold: tickets,
            totalConcerts: events.length,
            revenueByGenre: revenueByGenreArray,
            monthlyRevenue: monthlyRevenueArray
        };
    }, [events, transactions]);

    const COLORS = ['#3b82f6', '#8b5cf6', '#ec4899', '#22c55e', '#f97316', '#14b8a6'];

    return (
        <div className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                <Card>
                    <CardHeader>
                       <div className="flex flex-row items-center justify-between">
                         <CardTitle className="text-sm font-medium">Pendapatan Kotor</CardTitle>
                         <DollarSignIcon className="h-4 w-4 text-slate-500 dark:text-slate-400" />
                       </div>
                       <div className="mt-4">
                        <div className="text-3xl font-bold">{formatCurrency(totalRevenue)}</div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">Total pendapatan dari semua penjualan tiket.</p>
                       </div>
                    </CardHeader>
                </Card>
                 <Card>
                    <CardHeader>
                       <div className="flex flex-row items-center justify-between">
                        <CardTitle className="text-sm font-medium">Total Konser</CardTitle>
                        <CalendarIcon className="h-4 w-4 text-slate-500 dark:text-slate-400" />
                       </div>
                       <div className="mt-4">
                        <div className="text-3xl font-bold">{formatNumber(totalConcerts)}</div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">Jumlah konser yang dikelola di platform.</p>
                       </div>
                    </CardHeader>
                </Card>
                <Card>
                    <CardHeader>
                       <div className="flex flex-row items-center justify-between">
                        <CardTitle className="text-sm font-medium">Tiket Terjual</CardTitle>
                        <TicketIcon className="h-4 w-4 text-slate-500 dark:text-slate-400" />
                       </div>
                       <div className="mt-4">
                        <div className="text-3xl font-bold">{formatNumber(totalTicketsSold)}</div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">Total semua tiket yang terjual.</p>
                       </div>
                    </CardHeader>
                </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card className="lg:col-span-2">
                    <CardHeader>
                        <CardTitle>Tinjauan Pendapatan Bulanan</CardTitle>
                        <CardDescription>Menampilkan total pendapatan per bulan selama setahun terakhir.</CardDescription>
                    </CardHeader>
                    <CardContent className="h-96">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={monthlyRevenue}>
                                <XAxis dataKey="month" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                                <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value: number) => `${formatCurrency(value / 1_000_000)} Jt`} />
                                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(148, 163, 184, 0.1)' }}/>
                                <Bar dataKey="revenue" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>Pendapatan per Genre</CardTitle>
                         <CardDescription>Distribusi pendapatan berdasarkan genre konser.</CardDescription>
                    </CardHeader>
                    <CardContent className="h-96 flex items-center justify-center">
                        {revenueByGenre.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie data={revenueByGenre} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={70} outerRadius={90} fill="#8884d8" paddingAngle={5}>
                                        {revenueByGenre.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke={'#FFF'} strokeWidth={2} />
                                        ))}
                                    </Pie>
                                    <Tooltip formatter={(value: number) => formatCurrency(value)} />
                                    <Legend iconSize={10} />
                                </PieChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="text-slate-500">
                                Belum ada data penjualan berdasarkan genre
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};

export default FinancialReport;
