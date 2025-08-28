import React, { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { TicketProvider } from './contexts/TicketContext';
import Login from './components/Login';
import Register from './components/Register';
import Dashboard from './components/Dashboard';
import LandingPage from './components/LandingPage';
import ForgotPassword from './components/ForgotPassword';

const AppContent: React.FC = () => {
  const { user } = useAuth();
  const [authView, setAuthView] = useState<'landing' | 'login' | 'register' | 'forgot-password'>('landing');

  if (user) {
    return (
      <TicketProvider>
        <Dashboard />
      </TicketProvider>
    );
  }

  switch (authView) {
    case 'login':
      return <Login onSwitchToRegister={() => setAuthView('register')} onBackToLanding={() => setAuthView('landing')} onNavigateToForgotPassword={() => setAuthView('forgot-password')} />;
    case 'register':
      return <Register onSwitchToLogin={() => setAuthView('login')} onBackToLanding={() => setAuthView('landing')} />;
    case 'forgot-password':
      return <ForgotPassword onSwitchToLogin={() => setAuthView('login')} />;
    case 'landing':
    default:
      return (
        <TicketProvider>
          <LandingPage onNavigateToLogin={() => setAuthView('login')} onNavigateToRegister={() => setAuthView('register')} />
        </TicketProvider>
      );
  }
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
};

export default App;
