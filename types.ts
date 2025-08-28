
export interface TicketTier {
    id: string;
    name: string;
    price: number;
    totalTickets: number;
    ticketsSold: number;
}

export enum Role {
  ADMIN = 'Administrator',
  ORGANIZER = 'Promotor Konser',
  CUSTOMER = 'Pelanggan',
}

export enum Gender {
  MALE = 'Laki-laki',
  FEMALE = 'Perempuan',
  OTHER = 'Lainnya',
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  status: 'Aktif' | 'Tidak Aktif';
  password?: string;
  age?: number;
  gender?: Gender;
  city?: string;
  province?: string;
  country?: string;
}

export interface Event {
  id: string;
  name: string; // Concert name
  artist: string;
  organizer: string; // Promotor name
  date: string;
  location: string;
  description: string;
  ticketTiers: TicketTier[];
  status: 'Akan Datang' | 'Penjualan Aktif' | 'Selesai' | 'Dibatalkan';
  genre: 'Pop' | 'Rock' | 'Jazz' | 'Hip-hop' | 'Elektronik' | 'Lainnya';
  imageUrl?: string;
  image_url?: string; // Database field name
  seatMapUrl?: string;
  seat_map_url?: string; // Database field name
}

export interface Transaction {
  id: string;
  eventId: string;
  userId: string;
  tierId: string;
  quantity: number;
  totalPrice: number;
  purchaseDate: string;
  status: 'Berhasil' | 'Tertunda' | 'Gagal' | 'Dibatalkan' | 'Telah Digunakan';
  expiryDate?: string;
}