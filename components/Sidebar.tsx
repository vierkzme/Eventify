import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Role } from '../types';
import { HomeIcon, CalendarIcon, UsersIcon, PieChartIcon, TicketIcon, SearchIcon, PackageIcon } from './ui/Icons';

interface SidebarProps {
  activeView: string;
  setActiveView: (view: string) => void;
}

interface NavLinkProps {
    icon: React.ReactNode;
    label: string;
    viewName: string;
    activeView: string;
    onClick: (view: string) => void;
}

const NavLink: React.FC<NavLinkProps> = ({ icon, label, viewName, activeView, onClick }) => {
    const isActive = activeView === viewName;
    return (
        <a
            href="#"
            onClick={(e) => {
                e.preventDefault();
                onClick(viewName);
            }}
            className={`flex items-center px-4 py-2.5 text-sm font-medium rounded-lg transition-colors ${
                isActive 
                ? 'bg-slate-900 text-white dark:bg-slate-50 dark:text-slate-900' 
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'
            }`}
        >
            <div className="w-5 h-5 mr-3">{icon}</div>
            {label}
        </a>
    )
}

const Sidebar: React.FC<SidebarProps> = ({ activeView, setActiveView }) => {
  const { user } = useAuth();

  const renderAdminNav = () => (
    <>
      <NavLink icon={<HomeIcon />} label="Analitik" viewName="analytics" activeView={activeView} onClick={setActiveView} />
      <NavLink icon={<CalendarIcon />} label="Manajemen Konser" viewName="events" activeView={activeView} onClick={setActiveView} />
      <NavLink icon={<TicketIcon />} label="Manajemen Tiket" viewName="tickets" activeView={activeView} onClick={setActiveView} />
      <NavLink icon={<PackageIcon />} label="Manajemen Stok" viewName="stock" activeView={activeView} onClick={setActiveView} />
      <NavLink icon={<PieChartIcon />} label="Laporan Keuangan" viewName="finance" activeView={activeView} onClick={setActiveView} />
      <NavLink icon={<UsersIcon />} label="Manajemen Pengguna" viewName="users" activeView={activeView} onClick={setActiveView} />
    </>
  );

  const renderOrganizerNav = () => (
     <NavLink icon={<CalendarIcon />} label="Manajemen Konser" viewName="my-concerts" activeView={activeView} onClick={setActiveView} />
  );

  const renderCustomerNav = () => (
     <>
        <NavLink icon={<SearchIcon />} label="Jelajahi Konser" viewName="browse-events" activeView={activeView} onClick={setActiveView} />
        <NavLink icon={<TicketIcon />} label="Tiket Saya" viewName="my-tickets" activeView={activeView} onClick={setActiveView} />
     </>
  );

  return (
    <aside className="hidden md:flex flex-col w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800">
      <div className="flex items-center justify-center h-16 border-b border-slate-200 dark:border-slate-800">
         <div className="flex items-center space-x-2">
            <TicketIcon className="h-6 w-6 text-slate-900 dark:text-slate-50" />
            <span className="font-bold text-lg">Eventify</span>
        </div>
      </div>
      <nav className="flex-1 p-4 space-y-2">
        {user?.role === Role.ADMIN && renderAdminNav()}
        {user?.role === Role.ORGANIZER && renderOrganizerNav()}
        {user?.role === Role.CUSTOMER && renderCustomerNav()}
      </nav>
    </aside>
  );
};

export default Sidebar;