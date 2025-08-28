import React, { useState, useMemo, useEffect } from 'react';
import { Event, TicketTier } from '../types';
import { useTickets } from '../contexts/TicketContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/Card';
import Select from './ui/Select';
import Label from './ui/Label';
import Input from './ui/Input';
import Button from './ui/Button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/Table';

const StockManagement: React.FC = () => {
  const { events, loadEvents } = useTickets();
  const [selectedEventId, setSelectedEventId] = useState<string>('');
  const [editableTiers, setEditableTiers] = useState<TicketTier[]>([]);
  const [successMessage, setSuccessMessage] = useState<string>('');

  const activeEvents = useMemo(() => events.filter(e => e.status === 'Akan Datang' || e.status === 'Penjualan Aktif'), [events]);
  
  const selectedEvent = useMemo(() => {
    return events.find(e => e.id === selectedEventId);
  }, [events, selectedEventId]);

  useEffect(() => {
    if (selectedEvent) {
      setEditableTiers(JSON.parse(JSON.stringify(selectedEvent.ticketTiers)));
    } else {
      setEditableTiers([]);
    }
    setSuccessMessage('');
  }, [selectedEvent]);

  const handleTierChange = (index: number, newTotalTickets: number) => {
    const tier = editableTiers[index];
    if (newTotalTickets < tier.ticketsSold) {
        return;
    }
    const updatedTiers = [...editableTiers];
    updatedTiers[index] = { ...tier, totalTickets: newTotalTickets };
    setEditableTiers(updatedTiers);
    setSuccessMessage('');
  };

  const handleSaveChanges = () => {
    if (!selectedEventId) return;
    // For now, we'll just show a success message
    // In a real implementation, this would call an API to update the event
    console.log('Updating event with new ticket tiers:', editableTiers);
    // Simulate successful update
    setTimeout(() => setSuccessMessage(''), 3000);
  };
  
  const isSaveDisabled = useMemo(() => {
      if (!selectedEvent) return true;
      return JSON.stringify(selectedEvent.ticketTiers) === JSON.stringify(editableTiers);
  }, [selectedEvent, editableTiers]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Manajemen Stok Tiket Cepat</CardTitle>
        <CardDescription>Pilih konser untuk melihat dan menyesuaikan alokasi tiket per kategori secara cepat.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="max-w-md space-y-2">
          <Label htmlFor="event-select">Pilih Konser Aktif atau Akan Datang</Label>
          <Select id="event-select" value={selectedEventId} onChange={e => setSelectedEventId(e.target.value)}>
            <option value="">-- Pilih Konser --</option>
            {activeEvents.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
          </Select>
        </div>

        {selectedEvent && (
          <div className="mt-6 border-t pt-6 dark:border-slate-800">
            <h3 className="text-lg font-semibold mb-4">Ubah Stok untuk: {selectedEvent.name}</h3>
            <div className="border rounded-lg dark:border-slate-700">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Nama Kategori</TableHead>
                            <TableHead className="text-center">Tiket Terjual</TableHead>
                            <TableHead className="w-1/3">Total Stok Tiket</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {editableTiers.map((tier, index) => (
                        <TableRow key={tier.id}>
                            <TableCell className="font-medium">{tier.name}</TableCell>
                            <TableCell className="text-center">{tier.ticketsSold.toLocaleString('id-ID')}</TableCell>
                            <TableCell>
                                <Input 
                                    type="number" 
                                    value={tier.totalTickets} 
                                    onChange={e => handleTierChange(index, parseInt(e.target.value, 10) || 0)}
                                    min={tier.ticketsSold}
                                    className="max-w-xs"
                                    aria-label={`Total stok untuk ${tier.name}`}
                                />
                            </TableCell>
                        </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
            <div className="flex justify-end items-center mt-4 gap-4">
                {successMessage && <p className="text-sm text-green-600 dark:text-green-400">{successMessage}</p>}
                <Button onClick={handleSaveChanges} disabled={isSaveDisabled}>
                    Simpan Perubahan
                </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default StockManagement;
