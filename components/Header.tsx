
import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import Button from './ui/Button';

interface HeaderProps {
  title: string;
}

const Header: React.FC<HeaderProps> = ({ title }) => {
  const { user, logout } = useAuth();

  return (
    <header className="flex items-center justify-between h-16 px-6 border-b border-slate-200 dark:border-slate-800">
      <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-50">{title}</h1>
      <div className="flex items-center space-x-4">
        <div className="text-sm text-right">
            <p className="font-semibold text-slate-800 dark:text-slate-200">{user?.name}</p>
            <p className="text-slate-600 dark:text-slate-400">{user?.role}</p>
        </div>
        <Button variant="outline" size="sm" onClick={logout}>
          Keluar
        </Button>
      </div>
    </header>
  );
};

export default Header;