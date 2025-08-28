# Eventify - Your Event, Simplified

## Description

Eventify is a modern and elegant platform for discovering, creating, and managing events. Eventify provides a seamless ticketing system and powerful tools for organizers, as well as a wonderful experience for attendees.

## Key Features

- 🎫 Multi-tier ticket management system
- 👥 Role-based access control (Admin, Promoter, Customer)
- 💳 Payment integration
- 📊 Analytics and reporting dashboard
- 🔐 Secure JWT authentication
- 📱 Responsive design

## Technology Used

- **Frontend:** React 19, TypeScript, Vite
- **Backend:** Node.js, Express.js
- **Database:** MySQL
- **Authentication:** JWT
- **UI Libraries:** Framer Motion, Recharts

## Installation and Setup

### Prerequisites

- Node.js (v18 or higher)
- MySQL Server
- npm or yarn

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

## Documentation

- [Frontend Documentation](./docs/index.html)
- [Backend API Documentation](./docs/backend/index.html)
- [Database Schema](./backend/database/schema.sql)

## Scripts Documentation

```bash
# Generate TypeScript documentation
npm run docs:generate

# Generate JavaScript/Backend documentation
npm run docs:jsdoc

# Serve documentation locally
npm run docs:serve
```

## Structure Project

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
