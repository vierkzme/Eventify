
import React, { createContext, useState, useContext, ReactNode, useCallback, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { Transaction, Event, TicketTier } from '../types';
import { transactionsAPI, eventsAPI } from '../services/api';

interface TicketContextType {
  transactions: Transaction[];
  events: Event[];
  loading: boolean;
  initiatePurchase: (event: Event, tier: TicketTier, quantity: number) => Promise<Transaction>;
  confirmPurchase: (transactionId: string) => Promise<void>;
  cancelTransaction: (transactionId: string) => Promise<void>;
  markAsUsed: (transactionId: string) => Promise<boolean>;
  adminCancelTicket: (transactionId: string) => Promise<void>;
  loadTransactions: () => Promise<void>;
  loadEvents: () => Promise<void>;
}

const TicketContext = createContext<TicketContextType | undefined>(undefined);

export const TicketProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(false);

  // Load transactions
  const loadTransactions = useCallback(async () => {
    if (!user) return;

    try {
      setLoading(true);
      const fetchedTransactions = await transactionsAPI.getAll();
      setTransactions(fetchedTransactions);
    } catch (error) {
      console.error('Failed to load transactions:', error);
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Load events
  const loadEvents = useCallback(async () => {
    try {
      setLoading(true);
      const fetchedEvents = await eventsAPI.getAll();
      setEvents(fetchedEvents);
    } catch (error) {
      console.error('Failed to load events:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  // Load data when user changes
  useEffect(() => {
    loadEvents();
    if (user) {
      loadTransactions();
    }
  }, [user, loadEvents, loadTransactions]);

  const initiatePurchase = useCallback(async (event: Event, tier: TicketTier, quantity: number): Promise<Transaction> => {
    if (!user) {
      throw new Error('Anda harus masuk untuk membeli tiket.');
    }

    try {
      const response = await transactionsAPI.create({
        eventId: event.id,
        tierId: tier.id,
        quantity
      });

      // Add to local state
      setTransactions(prev => [response.transaction, ...prev]);

      return response.transaction;
    } catch (error: any) {
      throw new Error(error.message || 'Failed to initiate purchase');
    }
  }, [user]);

  const confirmPurchase = useCallback(async (transactionId: string): Promise<void> => {
    try {
      await transactionsAPI.confirm(transactionId);

      // Update local state
      setTransactions(prev =>
        prev.map(t =>
          t.id === transactionId ? { ...t, status: 'Berhasil' } : t
        )
      );

      // Reload events to get updated ticket counts
      await loadEvents();
    } catch (error: any) {
      throw new Error(error.message || 'Failed to confirm purchase');
    }
  }, [loadEvents]);
  
  const cancelTransaction = useCallback(async (transactionId: string): Promise<void> => {
    try {
      await transactionsAPI.cancel(transactionId);

      // Update local state
      setTransactions(prev =>
        prev.map(t =>
          t.id === transactionId ? { ...t, status: 'Dibatalkan' } : t
        )
      );

      // Reload events to get updated ticket counts
      await loadEvents();
    } catch (error: any) {
      throw new Error(error.message || 'Failed to cancel transaction');
    }
  }, [loadEvents]);
  
  const markAsUsed = useCallback(async (transactionId: string): Promise<boolean> => {
    try {
      await transactionsAPI.markAsUsed(transactionId);

      // Update local state
      setTransactions(prev =>
        prev.map(t =>
          t.id === transactionId ? { ...t, status: 'Telah Digunakan' } : t
        )
      );

      return true;
    } catch (error: any) {
      console.error('Failed to mark as used:', error);
      return false;
    }
  }, []);

  const adminCancelTicket = useCallback(async (transactionId: string): Promise<void> => {
    try {
      await transactionsAPI.cancel(transactionId);

      // Update local state
      setTransactions(prev =>
        prev.map(t =>
          t.id === transactionId ? { ...t, status: 'Dibatalkan' } : t
        )
      );

      // Reload events to get updated ticket counts
      await loadEvents();
    } catch (error: any) {
      throw new Error(error.message || 'Failed to cancel ticket');
    }
  }, [loadEvents]);


  return (
    <TicketContext.Provider value={{
      transactions,
      events,
      loading,
      initiatePurchase,
      confirmPurchase,
      cancelTransaction,
      markAsUsed,
      adminCancelTicket,
      loadTransactions,
      loadEvents
    }}>
      {children}
    </TicketContext.Provider>
  );
};

export const useTickets = () => {
  const context = useContext(TicketContext);
  if (context === undefined) {
    throw new Error('useTickets must be used within a TicketProvider');
  }
  return context;
};
