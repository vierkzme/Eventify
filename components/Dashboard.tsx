
import React, { useState, useMemo, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Role } from '../types';
import { Card, CardContent, CardHeader, CardTitle } from './ui/Card';
import AdminDashboard from './AdminDashboard';
import EventManagement from './EventManagement';
import Sidebar from './Sidebar';
import Header from './Header';
import FinancialReport from './FinancialReport';
import CustomerDashboard from './CustomerDashboard';
import PromoterConcertManagement from './PromoterConcertManagement';
import TicketManagement from './TicketManagement';
import StockManagement from './StockManagement';
import UserManagement from './UserManagement';

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  
  const getDefaultView = (role?: Role) => {
    switch (role) {
      case Role.ADMIN: return 'analytics';
      case Role.ORGANIZER: return 'my-concerts';
      case Role.CUSTOMER: return 'browse-events';
      default: return 'analytics';
    }
  };

  const [activeView, setActiveView] = useState(getDefaultView(user?.role));

  useEffect(() => {
    if (user) {
      setActiveView(getDefaultView(user.role));
    }
  }, [user]);

  const pageTitle = useMemo(() => {
    switch (activeView) {
      case 'analytics': return 'Analitik & Dasbor';
      case 'events': return 'Manajemen Konser';
      case 'tickets': return 'Manajemen Tiket';
      case 'stock': return 'Manajemen Stok Tiket';
      case 'finance': return 'Laporan Keuangan';
      case 'users': return 'Manajemen Pengguna';
      case 'browse-events': return 'Jelajahi Konser';
      case 'my-tickets': return 'Tiket Saya';
      case 'my-concerts': return 'Manajemen Konser Saya';
      default: return 'Dasbor';
    }
  }, [activeView]);

  const renderAdminContent = () => {
    switch (activeView) {
      case 'analytics':
        return <AdminDashboard />;
      case 'events':
        return <EventManagement />;
      case 'tickets':
        return <TicketManagement />;
      case 'stock':
        return <StockManagement />;
      case 'finance':
        return <FinancialReport />;
      case 'users':
        return <UserManagement />;
      default:
        return <AdminDashboard />;
    }
  };

  const renderContent = () => {
    switch (user?.role) {
      case Role.ADMIN:
        return renderAdminContent();
      case Role.ORGANIZER:
        return <PromoterConcertManagement />;
      case Role.CUSTOMER:
        return <CustomerDashboard activeView={activeView} />;
      default:
        return <p>Peran pengguna tidak dikenali.</p>;
    }
  };

  return (
    <div className="flex min-h-screen w-full bg-slate-100 dark:bg-slate-950">
        <Sidebar activeView={activeView} setActiveView={setActiveView} />
        <div className="flex flex-col flex-1">
            <Header title={pageTitle} />
            <main className="flex-1 p-6">
                {renderContent()}
            </main>
        </div>
    </div>
  );
};

export default Dashboard;