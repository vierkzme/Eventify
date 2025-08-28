# Eventify - Your Event, Simplified

## Deskripsi

Eventify adalah platform modern dan elegan untuk menemukan, membuat, dan mengelola event. Eventify menyediakan sistem tiket yang seamless dan tools yang powerful untuk organizer serta pengalaman yang indah untuk attendees.

## Fitur Utama

- 🎫 Sistem manajemen tiket multi-tier
- 👥 Role-based access control (Admin, Promoter, Customer)
- 💳 Integrasi pembayaran
- 📊 Dashboard analytics dan reporting
- 🔐 Autentikasi JWT yang aman
- 📱 Responsive design

## Teknologi yang Digunakan

- **Frontend:** React 19, TypeScript, Vite
- **Backend:** Node.js, Express.js
- **Database:** MySQL
- **Authentication:** JWT
- **UI Libraries:** Framer Motion, Recharts

## Instalasi dan Setup

### Prerequisites

- Node.js (v18 atau lebih tinggi)
- MySQL Server
- npm atau yarn

### Frontend Setup

```bash
npm install
npm run dev
```

### Backend Setup

```bash
cd backend
npm install
npm run dev
```

### Database Setup

```bash
cd backend
node setup-db.js
```

## Dokumentasi

- [Frontend Documentation](./docs/index.html)
- [Backend API Documentation](./docs/backend/index.html)
- [Database Schema](./backend/database/schema.sql)

## Scripts Dokumentasi

```bash
# Generate TypeScript documentation
npm run docs:generate

# Generate JavaScript/Backend documentation
npm run docs:jsdoc

# Serve documentation locally
npm run docs:serve
```

## Struktur Project

```
eventify/
├── components/          # React components
├── contexts/           # React contexts
├── services/           # API services
├── hooks/              # Custom hooks
├── backend/            # Backend server
│   ├── routes/         # API routes
│   ├── config/         # Configuration
│   ├── middleware/     # Express middleware
│   └── database/       # Database schema
├── docs/               # Generated documentation
└── types.ts            # TypeScript definitions
```

## API Endpoints

### Authentication

- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `POST /api/auth/reset-password` - Reset password

### Events

- `GET /api/events` - Get all events
- `POST /api/events` - Create new event
- `PUT /api/events/:id` - Update event
- `DELETE /api/events/:id` - Delete event

### Transactions

- `POST /api/transactions/purchase` - Purchase tickets
- `GET /api/transactions/user/:userId` - Get user transactions

## Contributing

1. Fork the repository
2. Create feature branch
3. Commit changes
4. Push to branch
5. Create Pull Request

## License

MIT License
