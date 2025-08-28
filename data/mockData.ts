

import { Event, Transaction, TicketTier, User, Role, Gender } from '../types';

export const mockUsers: User[] = [
  { id: '1', name: 'Admin User', email: 'admin@example.com', role: Role.ADMIN, status: 'Aktif', password: 'password123' },
  { id: '2', name: 'Promotor Konser', email: 'organizer@example.com', role: Role.ORGANIZER, status: 'Aktif', password: 'password123' },
  { id: '3', name: 'Customer User', email: 'customer@example.com', role: Role.CUSTOMER, status: 'Aktif', password: 'password123', age: 25, gender: Gender.MALE, city: 'Jakarta Selatan', province: 'DKI Jakarta', country: 'Indonesia' },
  { id: '4', name: 'Budi Santoso', email: 'budi.s@example.com', role: Role.CUSTOMER, status: 'Aktif', password: 'password123', age: 30, gender: Gender.MALE, city: 'Bandung', province: 'Jawa Barat', country: 'Indonesia' },
  { id: '5', name: 'Siti Aminah', email: 'siti.a@example.com', role: Role.CUSTOMER, status: 'Tidak Aktif', password: 'password123', age: 22, gender: Gender.FEMALE, city: 'Surabaya', province: 'Jawa Timur', country: 'Indonesia' },
  { id: '6', name: 'Gigs United', email: 'gigs@example.com', role: Role.ORGANIZER, status: 'Aktif', password: 'password123' },
  { id: '7', name: 'Dewi Lestari', email: 'dewi.l@example.com', role: Role.CUSTOMER, status: 'Aktif', password: 'password123', age: 28, gender: Gender.FEMALE, city: 'Yogyakarta', province: 'DI Yogyakarta', country: 'Indonesia' },
  { id: '8', name: 'Eko Nugroho', email: 'eko.n@example.com', role: Role.CUSTOMER, status: 'Aktif', password: 'password123', age: 35, gender: Gender.MALE, city: 'Semarang', province: 'Jawa Tengah', country: 'Indonesia' },
  { id: '9', name: 'Indah Permata', email: 'indah.p@example.com', role: Role.CUSTOMER, status: 'Aktif', password: 'password123', age: 19, gender: Gender.FEMALE, city: 'Medan', province: 'Sumatera Utara', country: 'Indonesia' },
  { id: '10', name: 'SoundScape Live', email: 'soundscape@example.com', role: Role.ORGANIZER, status: 'Aktif', password: 'password123' },
  { id: '11', name: 'Rina Wulandari', email: 'rina.w@example.com', role: Role.CUSTOMER, status: 'Tidak Aktif', password: 'password123', age: 24, gender: Gender.FEMALE, city: 'Makassar', province: 'Sulawesi Selatan', country: 'Indonesia' },
  { id: '12', name: 'Admin Cadangan', email: 'admin2@example.com', role: Role.ADMIN, status: 'Aktif', password: 'password123' },
];

const oneMonthAgo = new Date();
oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);
const twoMonthsAgo = new Date();
twoMonthsAgo.setMonth(twoMonthsAgo.getMonth() - 2);
const oneWeekFromNow = new Date();
oneWeekFromNow.setDate(oneWeekFromNow.getDate() + 7);
const twoWeeksFromNow = new Date();
twoWeeksFromNow.setDate(twoWeeksFromNow.getDate() + 14);

export const mockEvents: Event[] = [
  {
    id: 'evt1',
    name: 'Konser Pop Sensation',
    artist: 'Andini',
    organizer: 'MusikFest Indonesia', // Not a user, a string name
    date: '2024-08-17T19:00:00Z',
    location: 'Stadion Utama Gelora Bung Karno',
    description: 'Perayaan musik pop termegah tahun ini bersama Andini dan bintang tamu lainnya.',
    ticketTiers: [
        { id: 'evt1-vip', name: 'VIP', price: 1500000, totalTickets: 1000, ticketsSold: 950 },
        { id: 'evt1-cat1', name: 'CAT 1', price: 750000, totalTickets: 5000, ticketsSold: 4850 },
        { id: 'evt1-cat2', name: 'CAT 2', price: 450000, totalTickets: 10000, ticketsSold: 9740 },
    ],
    status: 'Penjualan Aktif',
    genre: 'Pop',
    imageUrl: 'https://images.unsplash.com/photo-1524368535928-5b5e00ddc76b?ixlib=rb-4.0.3&q=85&fm=jpg&crop=entropy&cs=srgb&w=1200',
    seatMapUrl: 'https://i.imgur.com/YVhfJ2t.png',
  },
  {
    id: 'evt2',
    name: 'Rock Legacy Tour',
    artist: 'The Legends',
    organizer: 'Gigs United',
    date: '2024-09-05T20:00:00Z',
    location: 'Jakarta International Stadium',
    description: 'Saksikan kembalinya band rock legendaris The Legends dalam tur reuni mereka.',
    ticketTiers: [
        { id: 'evt2-fest', name: 'Festival', price: 800000, totalTickets: 8000, ticketsSold: 6200 },
        { id: 'evt2-trib', name: 'Tribune', price: 550000, totalTickets: 12000, ticketsSold: 10100 },
    ],
    status: 'Penjualan Aktif',
    genre: 'Rock',
    imageUrl: 'https://images.unsplash.com/photo-1547807334-8c8a10d9f0c2?q=80&w=1200&auto=format&fit=crop',
  },
  {
    id: 'evt3',
    name: 'Jazz Night Serenade',
    artist: 'Budi Jazz Quartet',
    organizer: 'SoundScape Live',
    date: twoMonthsAgo.toISOString(),
    location: 'Teater Salihara',
    description: 'Malam yang intim dan merdu dengan alunan jazz dari Budi Jazz Quartet.',
    ticketTiers: [
        { id: 'evt3-reg', name: 'Regular', price: 350000, totalTickets: 500, ticketsSold: 500 },
    ],
    status: 'Selesai',
    genre: 'Jazz',
    imageUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?ixlib=rb-4.0.3&q=85&fm=jpg&crop=entropy&cs=srgb&w=1200',
  },
   {
    id: 'evt4',
    name: 'Hip-hop Underground Showcase',
    artist: 'MC Flow & DJ Beat',
    organizer: 'Gigs United',
    date: '2024-10-12T21:00:00Z',
    location: 'GBK Basketball Hall',
    description: 'Pertunjukan bakat-bakat hip-hop underground terbaik di Jakarta.',
    ticketTiers: [
        { id: 'evt4-early', name: 'Early Bird', price: 250000, totalTickets: 300, ticketsSold: 300 },
        { id: 'evt4-normal', name: 'Regular', price: 350000, totalTickets: 700, ticketsSold: 450 },
    ],
    status: 'Akan Datang',
    genre: 'Hip-hop',
    imageUrl: 'https://images.unsplash.com/photo-1618641986557-1ecd230959aa?q=80&w=1200&auto=format&fit=crop',
  },
  {
    id: 'evt5',
    name: 'EDM Festival: Electric Dreams',
    artist: 'DJs from Around the World',
    organizer: 'SoundScape Live',
    date: '2024-11-22T18:00:00Z',
    location: 'Pantai Ancol',
    description: 'Festival musik elektronik terbesar dengan jajaran DJ internasional.',
    ticketTiers: [
        { id: 'evt5-ga', name: 'General Admission', price: 950000, totalTickets: 15000, ticketsSold: 3200 },
        { id: 'evt5-vip', name: 'VIP Access', price: 2500000, totalTickets: 1000, ticketsSold: 250 },
    ],
    status: 'Akan Datang',
    genre: 'Elektronik',
    imageUrl: 'https://images.unsplash.com/photo-1429962714451-bb934ecdc4ec?q=80&w=1200&auto=format&fit=crop',
  },
  {
    id: 'evt6',
    name: 'Indie Folk Gathering',
    artist: 'Senja & Pagi',
    organizer: 'Promotor Konser',
    date: twoWeeksFromNow.toISOString(),
    location: 'Taman Suropati',
    description: 'Nikmati suasana sore yang syahdu dengan musik folk akustik.',
    ticketTiers: [
        { id: 'evt6-reg', name: 'Regular', price: 150000, totalTickets: 400, ticketsSold: 120 },
    ],
    status: 'Penjualan Aktif',
    genre: 'Lainnya',
    imageUrl: 'https://images.unsplash.com/photo-1506157786151-b8491531f063?ixlib=rb-4.0.3&q=85&fm=jpg&crop=entropy&cs=srgb&w=1200',
  },
  {
    id: 'evt7',
    name: 'Symphony of the Stars',
    artist: 'Jakarta Philharmonic Orchestra',
    organizer: 'MusikFest Indonesia',
    date: oneMonthAgo.toISOString(),
    location: 'Aula Simfonia Jakarta',
    description: 'Sebuah malam keajaiban musik klasik di bawah arahan konduktor ternama.',
    ticketTiers: [
        { id: 'evt7-silver', name: 'Silver', price: 500000, totalTickets: 300, ticketsSold: 300 },
        { id: 'evt7-gold', name: 'Gold', price: 850000, totalTickets: 200, ticketsSold: 200 },
        { id: 'evt7-platinum', name: 'Platinum', price: 1200000, totalTickets: 100, ticketsSold: 100 },
    ],
    status: 'Selesai',
    genre: 'Lainnya',
    imageUrl: 'https://images.unsplash.com/photo-1550614399-53b43bf5a5b5?q=80&w=1200&auto=format&fit=crop',
  },
  {
    id: 'evt8',
    name: 'Metal Mayhem Fest',
    artist: 'Various Artists',
    organizer: 'Gigs United',
    date: oneWeekFromNow.toISOString(),
    location: 'Lapangan Banteng',
    description: 'Festival musik metal yang akan menggetarkan Jakarta! Headbang bersama band-band cadas ibu kota.',
    ticketTiers: [
        { id: 'evt8-presale', name: 'Presale', price: 300000, totalTickets: 1000, ticketsSold: 980 },
        { id: 'evt8-normal', name: 'On the Spot', price: 400000, totalTickets: 500, ticketsSold: 150 },
    ],
    status: 'Penjualan Aktif',
    genre: 'Rock',
  },
  {
    id: 'evt9',
    name: 'Summer Pop Party',
    artist: 'Starry Eyes',
    organizer: 'Promotor Konser',
    date: '2024-06-15T19:00:00Z',
    location: 'Beach City Ancol',
    description: 'Pesta pop musim panas yang dibatalkan karena alasan teknis. Semua tiket akan di-refund.',
    ticketTiers: [
        { id: 'evt9-reg', name: 'Regular', price: 400000, totalTickets: 2000, ticketsSold: 1500 },
    ],
    status: 'Dibatalkan',
    genre: 'Pop',
    imageUrl: 'https://images.unsplash.com/photo-1569932135546-faf510b65620?q=80&w=1200&auto=format&fit=crop',
  },
  {
    id: 'evt10',
    name: 'Senandung Malam Akustik',
    artist: 'Rian & Friends',
    organizer: 'SoundScape Live',
    date: '2025-01-25T19:30:00Z',
    location: 'Amphitheater Senayan Park',
    description: 'Nikmati malam yang syahdu dengan lantunan musik akustik di bawah bintang.',
    ticketTiers: [
        { id: 'evt10-reg', name: 'Regular', price: 250000, totalTickets: 500, ticketsSold: 0 }
    ],
    status: 'Akan Datang',
    genre: 'Lainnya',
    imageUrl: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?ixlib=rb-4.0.3&q=85&fm=jpg&crop=entropy&cs=srgb&w=1200',
  },
  {
    id: 'evt11',
    name: 'SeoulVibe Jakarta 2025',
    artist: 'Starlight Five',
    organizer: 'MusikFest Indonesia',
    date: '2025-02-14T19:00:00Z',
    location: 'ICE BSD Hall 5-8',
    description: 'Grup K-Pop sensasional, Starlight Five, hadir untuk pertama kalinya di Jakarta!',
    ticketTiers: [
        { id: 'evt11-diamond', name: 'Diamond', price: 3500000, totalTickets: 500, ticketsSold: 0 },
        { id: 'evt11-platinum', name: 'Platinum', price: 2500000, totalTickets: 1500, ticketsSold: 0 },
        { id: 'evt11-gold', name: 'Gold', price: 1500000, totalTickets: 3000, ticketsSold: 0 },
    ],
    status: 'Akan Datang',
    genre: 'Pop',
    imageUrl: 'https://images.unsplash.com/photo-1585230699768-a31a4d76e48f?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
  },
  {
    id: 'evt12',
    name: 'Jakarta Headbangers Ball',
    artist: 'Krakatau Steel & various artists',
    organizer: 'Gigs United',
    date: '2025-03-08T16:00:00Z',
    location: 'Stadion Madya',
    description: 'Festival musik metal satu hari penuh dengan band-band cadas terbaik tanah air.',
    ticketTiers: [
        { id: 'evt12-moshing', name: 'Moshing Zone', price: 450000, totalTickets: 2000, ticketsSold: 0 },
        { id: 'evt12-tribune', name: 'Tribune', price: 300000, totalTickets: 4000, ticketsSold: 0 },
    ],
    status: 'Akan Datang',
    genre: 'Rock',
    imageUrl: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?q=80&w=1200&auto=format&fit=crop',
  },
  {
    id: 'evt13',
    name: 'A Night at the Movies: Orchestra',
    artist: 'Nusantara Symphony Orchestra',
    organizer: 'SoundScape Live',
    date: '2025-04-19T20:00:00Z',
    location: 'JIEXPO Theatre',
    description: 'Dengarkan lagu-lagu tema film legendaris yang dibawakan secara megah oleh Nusantara Symphony Orchestra.',
    ticketTiers: [
        { id: 'evt13-vvip', name: 'VVIP', price: 1800000, totalTickets: 200, ticketsSold: 0 },
        { id: 'evt13-vip', name: 'VIP', price: 1200000, totalTickets: 500, ticketsSold: 0 },
        { id: 'evt13-reg', name: 'Regular', price: 750000, totalTickets: 1000, ticketsSold: 0 },
    ],
    status: 'Akan Datang',
    genre: 'Lainnya',
    imageUrl: 'https://plus.unsplash.com/premium_photo-1681778951995-3dcc70a85209?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1yZWxhdGVkfDQxfHx8ZW58MHx8fHx8',
  },
];


// Mock data for financial charts
export const mockFinancialData = [
  { month: 'Jan', revenue: 450_000_000 },
  { month: 'Feb', revenue: 320_000_000 },
  { month: 'Mar', revenue: 680_000_000 },
  { month: 'Apr', revenue: 510_000_000 },
  { month: 'Mei', revenue: 720_000_000 },
  { month: 'Jun', revenue: 600_000_000 },
  { month: 'Jul', revenue: 890_000_000 },
  { month: 'Ags', revenue: 950_000_000 },
  { month: 'Sep', revenue: 780_000_000 },
  { month: 'Okt', revenue: 1_120_000_000 },
  { month: 'Nov', revenue: 1_350_000_000 },
  { month: 'Des', revenue: 1_800_000_000 },
];

export const mockRevenueByGenre = mockEvents.reduce((acc, event) => {
    const revenue = event.ticketTiers.reduce((tierTotal, tier) => tierTotal + (tier.ticketsSold * tier.price), 0);
    const existingGenre = acc.find(item => item.name === event.genre);
    if (existingGenre) {
        existingGenre.value += revenue;
    } else {
        acc.push({ name: event.genre, value: revenue });
    }
    return acc;
}, [] as { name: string; value: number }[]);


// Mock data for customer transactions
export const mockTransactions: Transaction[] = [
  {
    id: 'txn1',
    eventId: 'evt3', // Jazz Night Serenade (Selesai)
    userId: '3',
    tierId: 'evt3-reg',
    quantity: 2,
    totalPrice: 700000,
    purchaseDate: new Date(twoMonthsAgo.setDate(twoMonthsAgo.getDate() - 5)).toISOString(),
    status: 'Telah Digunakan',
  },
  {
    id: 'txn2',
    eventId: 'evt1', // Konser Pop Sensation
    userId: '3',
    tierId: 'evt1-cat1',
    quantity: 1,
    totalPrice: 750000,
    purchaseDate: '2024-08-01T15:00:00Z',
    status: 'Berhasil',
  },
  {
    id: 'txn3',
    eventId: 'evt2', // Rock Legacy Tour
    userId: '3',
    tierId: 'evt2-fest',
    quantity: 4,
    totalPrice: 3200000,
    purchaseDate: '2024-08-05T09:12:00Z',
    status: 'Tertunda',
    expiryDate: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
  },
  {
    id: 'txn4',
    eventId: 'evt1', // Konser Pop Sensation
    userId: '4', // Budi Santoso
    tierId: 'evt1-vip',
    quantity: 2,
    totalPrice: 3000000,
    purchaseDate: '2024-08-02T10:00:00Z',
    status: 'Berhasil',
  },
  {
    id: 'txn5',
    eventId: 'evt2', // Rock Legacy Tour
    userId: '7', // Dewi Lestari
    tierId: 'evt2-trib',
    quantity: 2,
    totalPrice: 1100000,
    purchaseDate: '2024-08-10T14:20:00Z',
    status: 'Berhasil',
  },
  {
    id: 'txn6',
    eventId: 'evt7', // Symphony of the Stars (Selesai)
    userId: '8', // Eko Nugroho
    tierId: 'evt7-gold',
    quantity: 2,
    totalPrice: 1700000,
    purchaseDate: new Date(oneMonthAgo.setDate(oneMonthAgo.getDate() - 10)).toISOString(),
    status: 'Telah Digunakan',
  },
  {
    id: 'txn7',
    eventId: 'evt4', // Hip-hop Underground
    userId: '9', // Indah Permata
    tierId: 'evt4-normal',
    quantity: 3,
    totalPrice: 1050000,
    purchaseDate: '2024-08-15T18:00:00Z',
    status: 'Berhasil',
  },
  {
    id: 'txn8',
    eventId: 'evt5', // EDM Festival
    userId: '4', // Budi Santoso
    tierId: 'evt5-vip',
    quantity: 1,
    totalPrice: 2500000,
    purchaseDate: '2024-08-20T11:45:00Z',
    status: 'Berhasil',
  },
  {
    id: 'txn9',
    eventId: 'evt6', // Indie Folk
    userId: '3', // Customer User
    tierId: 'evt6-reg',
    quantity: 2,
    totalPrice: 300000,
    purchaseDate: new Date().toISOString(),
    status: 'Berhasil',
  },
  {
    id: 'txn10',
    eventId: 'evt1', // Pop Sensation
    userId: '8', // Eko Nugroho
    tierId: 'evt1-cat2',
    quantity: 5,
    totalPrice: 2250000,
    purchaseDate: '2024-07-28T20:30:00Z',
    status: 'Gagal',
  },
  {
    id: 'txn11',
    eventId: 'evt9', // Summer Pop Party (Dibatalkan)
    userId: '7', // Dewi Lestari
    tierId: 'evt9-reg',
    quantity: 2,
    totalPrice: 800000,
    purchaseDate: '2024-06-10T10:00:00Z',
    status: 'Dibatalkan',
  },
    {
    id: 'txn12',
    eventId: 'evt8', // Metal Mayhem
    userId: '9', // Indah Permata
    tierId: 'evt8-presale',
    quantity: 2,
    totalPrice: 600000,
    purchaseDate: new Date(new Date().setDate(new Date().getDate() - 3)).toISOString(),
    status: 'Berhasil',
  },
];