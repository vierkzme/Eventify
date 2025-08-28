
import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/Card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/Table';
import { useTickets } from '../contexts/TicketContext';
import { useAuth } from '../contexts/AuthContext';
import { Event, User, Transaction, Role } from '../types';
import { DollarSignIcon, TicketIcon, CalendarIcon, UsersIcon, LineChartIcon } from './ui/Icons';
import Label from './ui/Label';
import Select from './ui/Select';
import { ResponsiveContainer, LineChart, XAxis, YAxis, Tooltip, Line, PieChart, Pie, Cell, Legend, BarChart, Bar } from 'recharts';

const AdminDashboard: React.FC = () => {
  const { events, transactions } = useTickets();
  const { users } = useAuth();
  const [promoterFilter, setPromoterFilter] = useState('all');

  const promoters = useMemo(() => {
    const promoterSet = new Set(events.map(event => event.organizer));
    return Array.from(promoterSet);
  }, [events]);

  const filteredEvents = useMemo(() => {
    if (promoterFilter === 'all') {
      return events;
    }
    return events.filter(event => event.organizer === promoterFilter);
  }, [events, promoterFilter]);

  const analytics = useMemo(() => {
    let totalRevenue = 0;
    let totalTicketsSold = 0;
    filteredEvents.forEach(event => {
        (event.ticketTiers || []).forEach(tier => {
            // Ensure proper number conversion to avoid NaN
            const ticketsSold = Number(tier.ticketsSold) || 0;
            const price = Number(tier.price) || 0;
            totalRevenue += ticketsSold * price;
            totalTicketsSold += ticketsSold;
        });
    });
    const activeEvents = filteredEvents.filter(event => event.status === 'Penjualan Aktif' || event.status === 'Akan Datang').length;
    return { totalRevenue, totalTicketsSold, activeEvents };
  }, [filteredEvents]);

  const filteredTransactions = useMemo(() => {
    if (promoterFilter === 'all') {
      return transactions;
    }
    const eventsMap = new Map(events.map(e => [e.id, e]));
    return transactions.filter(t => {
        const event = eventsMap.get(t.eventId);
        return event?.organizer === promoterFilter;
    });
  }, [transactions, events, promoterFilter]);

  const salesTrendData = useMemo(() => {
    const salesByDate: { [key: string]: number } = {};
    const relevantTransactions = filteredTransactions.filter(t => t.status === 'Berhasil' || t.status === 'Telah Digunakan');

    relevantTransactions.forEach(t => {
      const date = new Date(t.purchaseDate).toISOString().split('T')[0];
      salesByDate[date] = (salesByDate[date] || 0) + t.quantity;
    });

    return Object.entries(salesByDate)
      .map(([date, ticketsSold]) => ({ date, ticketsSold }))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [filteredTransactions]);
  
  const successfulBuyersData = useMemo(() => {
    const usersMap = new Map(users.map(u => [u.id, u]));
    return filteredTransactions
        .filter(t => (t.status === 'Berhasil' || t.status === 'Telah Digunakan'))
        .map(t => ({
            quantity: t.quantity,
            user: usersMap.get(t.userId)
        }))
        .filter((item): item is { quantity: number, user: User } => !!item.user && item.user.role === Role.CUSTOMER);
  }, [filteredTransactions, users]);

  const ageDistributionData = useMemo(() => {
    const ageGroups: { [key: string]: number } = { '18-24': 0, '25-34': 0, '35-44': 0, '45+': 0, 'N/A': 0 };
    successfulBuyersData.forEach(({ quantity, user }) => {
        const age = user?.age;
        if (age) {
            if (age >= 18 && age <= 24) ageGroups['18-24'] += quantity;
            else if (age >= 25 && age <= 34) ageGroups['25-34'] += quantity;
            else if (age >= 35 && age <= 44) ageGroups['35-44'] += quantity;
            else if (age >= 45) ageGroups['45+'] += quantity;
            else ageGroups['N/A'] += quantity;
        } else {
            ageGroups['N/A'] += quantity;
        }
    });
    return Object.entries(ageGroups).map(([name, value]) => ({ name, 'Tiket Terjual': value }));
  }, [successfulBuyersData]);

  const genderDistributionData = useMemo(() => {
    const genderCounts: { [key: string]: number } = {};
    successfulBuyersData.forEach(({ quantity, user }) => {
        const gender = user?.gender || 'Tidak Diketahui';
        genderCounts[gender] = (genderCounts[gender] || 0) + quantity;
    });
    return Object.entries(genderCounts).map(([name, value]) => ({ name, value }));
  }, [successfulBuyersData]);

  const locationDistributionData = useMemo(() => {
    const cityCounts: { [key: string]: number } = {};
    successfulBuyersData.forEach(({ quantity, user }) => {
        const city = user?.city || 'Tidak Diketahui';
        cityCounts[city] = (cityCounts[city] || 0) + quantity;
    });
    const sortedCities = Object.entries(cityCounts).sort(([, a], [, b]) => b - a);
    const topCities = sortedCities.slice(0, 5);
    const otherCount = sortedCities.slice(5).reduce((acc, [, count]) => acc + count, 0);
    const chartData = topCities.map(([name, value]) => ({ name, 'Tiket Terjual': value }));
    if (otherCount > 0) {
        chartData.push({ name: 'Lainnya', 'Tiket Terjual': otherCount });
    }
    return chartData.reverse(); // Reverse for horizontal bar chart
  }, [successfulBuyersData]);


  const COLORS = ['#3b82f6', '#8b5cf6', '#ec4899'];
  
  const TrendTooltip = ({ active, payload, label }: any) => {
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

  const DemographicTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="rounded-lg border bg-white/80 p-2 shadow-sm backdrop-blur-sm dark:border-slate-800/80 dark:bg-slate-900/80">
          <p className="text-sm font-bold">{label}</p>
          <p className="text-sm text-slate-700 dark:text-slate-300">
            Tiket Terjual: <span className="font-bold">{payload[0].value.toLocaleString('id-ID')}</span>
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Card>
                <CardHeader>
                    <div className="flex flex-row items-center justify-between">
                        <CardTitle className="text-sm font-medium">Total Pendapatan</CardTitle>
                        <DollarSignIcon className="h-4 w-4 text-slate-500 dark:text-slate-400" />
                    </div>
                    <div className="mt-4">
                        <div className="text-3xl font-bold">{new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(analytics.totalRevenue)}</div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{promoterFilter === 'all' ? 'Total pendapatan dari semua konser' : `Pendapatan dari ${promoterFilter}`}</p>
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
                        <div className="text-3xl font-bold">{analytics.totalTicketsSold.toLocaleString('id-ID')}</div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{promoterFilter === 'all' ? 'Total tiket terjual di seluruh platform' : `Tiket terjual oleh ${promoterFilter}`}</p>
                    </div>
                </CardHeader>
            </Card>
            <Card>
                <CardHeader>
                    <div className="flex flex-row items-center justify-between">
                        <CardTitle className="text-sm font-medium">Konser Aktif & Akan Datang</CardTitle>
                        <CalendarIcon className="h-4 w-4 text-slate-500 dark:text-slate-400" />
                    </div>
                    <div className="mt-4">
                        <div className="text-3xl font-bold">+{analytics.activeEvents}</div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{promoterFilter === 'all' ? 'Total konser yang sedang berjalan' : `Konser aktif dari ${promoterFilter}`}</p>
                    </div>
                </CardHeader>
            </Card>
        </div>

        <Card>
            <CardHeader>
                <div className="flex flex-row items-center justify-between">
                    <div>
                        <CardTitle>Tren Penjualan Harian</CardTitle>
                        <CardDescription>{`Total tiket terjual per hari untuk ${promoterFilter === 'all' ? 'semua konser' : `konser dari ${promoterFilter}`}.`}</CardDescription>
                    </div>
                    <LineChartIcon className="h-5 w-5 text-slate-500 dark:text-slate-400"/>
                </div>
            </CardHeader>
            <CardContent className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={salesTrendData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                        <XAxis dataKey="date" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(str) => new Date(str).toLocaleDateString('id-ID', {month: 'short', day: 'numeric'})} />
                        <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                        <Tooltip content={<TrendTooltip />} />
                        <Line type="monotone" dataKey="ticketsSold" stroke="#3b82f6" strokeWidth={2} dot={{ r: 4, strokeWidth: 2, fill: '#fff' }} activeDot={{ r: 6 }}/>
                    </LineChart>
                </ResponsiveContainer>
            </CardContent>
        </Card>

        <Card>
            <CardHeader>
                <div className="flex flex-row items-center justify-between">
                    <div>
                        <CardTitle>Data Demografi Pembeli</CardTitle>
                        <CardDescription>{`Wawasan karakteristik pelanggan untuk ${promoterFilter === 'all' ? 'semua konser' : `konser dari ${promoterFilter}`}.`}</CardDescription>
                    </div>
                    <UsersIcon className="h-5 w-5 text-slate-500 dark:text-slate-400"/>
                </div>
            </CardHeader>
            <CardContent className="grid grid-cols-1 lg:grid-cols-3 gap-8 pt-6">
                <div className="lg:col-span-1">
                    <h3 className="font-semibold text-center mb-4">Distribusi Usia</h3>
                    <ResponsiveContainer width="100%" height={250}>
                        <BarChart data={ageDistributionData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                            <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                            <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                            <Tooltip content={<DemographicTooltip />} cursor={{ fill: 'rgba(148, 163, 184, 0.1)' }} />
                            <Bar dataKey="Tiket Terjual" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
                 <div className="lg:col-span-1 border-x-0 lg:border-x dark:border-slate-800 px-0 lg:px-8">
                    <h3 className="font-semibold text-center mb-4">Distribusi Jenis Kelamin</h3>
                    <ResponsiveContainer width="100%" height={250}>
                        <PieChart>
                            <Pie data={genderDistributionData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={60} outerRadius={80} fill="#8884d8" paddingAngle={5}>
                                {genderDistributionData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip formatter={(value: number, name: string) => [`${value.toLocaleString('id-ID')} tiket`, name]} />
                            <Legend iconSize={10} verticalAlign="bottom" />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
                <div className="lg:col-span-1">
                    <h3 className="font-semibold text-center mb-4">Top 5 Kota Pembeli</h3>
                    <ResponsiveContainer width="100%" height={250}>
                         <BarChart layout="vertical" data={locationDistributionData} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                            <XAxis type="number" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} hide/>
                            <YAxis type="category" dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} width={80} />
                            <Tooltip content={<DemographicTooltip />} cursor={{ fill: 'rgba(148, 163, 184, 0.1)' }} />
                            <Bar dataKey="Tiket Terjual" fill="#3b82f6" radius={[0, 4, 4, 0]} barSize={20} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </CardContent>
        </Card>

        <Card>
            <CardHeader>
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                        <CardTitle>Laporan Penjualan Tiket</CardTitle>
                        <CardDescription>{`Ringkasan penjualan tiket ${promoterFilter === 'all' ? 'per konser' : `untuk konser dari ${promoterFilter}`}.`}</CardDescription>
                    </div>
                     <div className="flex items-center gap-2 w-full sm:w-auto">
                        <Label htmlFor="promoter-filter" className="text-sm shrink-0">Promotor:</Label>
                        <Select
                            id="promoter-filter"
                            value={promoterFilter}
                            onChange={(e) => setPromoterFilter(e.target.value)}
                            className="w-full sm:w-48"
                        >
                            <option value="all">Semua Promotor</option>
                            {promoters.map(p => <option key={p} value={p}>{p}</option>)}
                        </Select>
                    </div>
                </div>
            </CardHeader>
            <CardContent>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead></TableHead>
                        <TableHead>Nama Konser</TableHead>
                        {promoterFilter === 'all' && <TableHead>Promotor</TableHead>}
                        <TableHead>Genre</TableHead>
                        <TableHead className="text-right">Tiket Terjual</TableHead>
                        <TableHead className="text-right">Total Tiket</TableHead>
                        <TableHead className="text-right">Pendapatan</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {filteredEvents.map(event => {
                        const ticketsSold = (event.ticketTiers || []).reduce((sum, tier) => sum + (Number(tier.ticketsSold) || 0), 0);
                        const totalTickets = (event.ticketTiers || []).reduce((sum, tier) => sum + (Number(tier.totalTickets) || 0), 0);
                        const revenue = (event.ticketTiers || []).reduce((sum, tier) => sum + ((Number(tier.ticketsSold) || 0) * (Number(tier.price) || 0)), 0);
                        return (
                            <TableRow key={event.id}>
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
                                        <CalendarIcon className="h-5 w-5 text-slate-400" />
                                    </div>
                                </TableCell>
                                <TableCell className="font-medium">{event.name} <span className="text-slate-500 dark:text-slate-400">by {event.artist}</span></TableCell>
                                {promoterFilter === 'all' && <TableCell>{event.organizer}</TableCell>}
                                <TableCell>{event.genre}</TableCell>
                                <TableCell className="text-right">{ticketsSold.toLocaleString('id-ID')}</TableCell>
                                <TableCell className="text-right">{totalTickets.toLocaleString('id-ID')}</TableCell>
                                <TableCell className="text-right">{new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(revenue)}</TableCell>
                            </TableRow>
                        )
                    })}
                </TableBody>
            </Table>
            </CardContent>
        </Card>
    </div>
  );
};

export default AdminDashboard;
