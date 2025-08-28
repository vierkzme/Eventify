
import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/Card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/Table';
import { Badge } from './ui/Badge';
import Input from './ui/Input';
import Select from './ui/Select';
import Label from './ui/Label';
import Button from './ui/Button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from './ui/Dialog';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from './ui/DropdownMenu';
import { useAuth } from '../contexts/AuthContext';
import { User, Role } from '../types';
import { SearchIcon, MoreHorizontalIcon } from './ui/Icons';

const UserManagement: React.FC = () => {
  const { user: currentUser, users, updateUser } = useAuth();

  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isRoleDialogOpen, setIsRoleDialogOpen] = useState(false);
  const [isStatusDialogOpen, setIsStatusDialogOpen] = useState(false);
  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false);
  const [newRole, setNewRole] = useState<Role>(Role.CUSTOMER);

  const protectedEmails = ['admin@example.com', 'customer@example.com', 'organizer@example.com'];

  const filteredUsers = useMemo(() => {
    let filtered = [...users];

    if (roleFilter !== 'all') {
      filtered = filtered.filter(u => u.role === roleFilter);
    }
    if (statusFilter !== 'all') {
      filtered = filtered.filter(u => u.status === statusFilter);
    }

    if (searchQuery) {
      const lowercasedQuery = searchQuery.toLowerCase();
      filtered = filtered.filter(u =>
        u.name.toLowerCase().includes(lowercasedQuery) ||
        u.email.toLowerCase().includes(lowercasedQuery)
      );
    }

    return filtered.sort((a,b) => a.name.localeCompare(b.name));
  }, [users, roleFilter, statusFilter, searchQuery]);

  const getStatusVariant = (status: User['status']): 'success' | 'destructive' => {
    return status === 'Aktif' ? 'success' : 'destructive';
  };
  
  const getRoleBadgeClass = (role: Role) => {
    switch(role) {
      case Role.ADMIN: return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300';
      case Role.ORGANIZER: return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
      case Role.CUSTOMER: return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200';
      default: return '';
    }
  }
  
  const openRoleDialog = (user: User) => {
    setSelectedUser(user);
    setNewRole(user.role);
    setIsRoleDialogOpen(true);
  };
  
  const openStatusDialog = (user: User) => {
    setSelectedUser(user);
    setIsStatusDialogOpen(true);
  }
  
  const openDetailDialog = (user: User) => {
    setSelectedUser(user);
    setIsDetailDialogOpen(true);
  }

  const handleUpdateRole = async () => {
    if (!selectedUser) return;
    await updateUser(selectedUser.id, { role: newRole });
    setIsRoleDialogOpen(false);
    setSelectedUser(null);
  };
  
  const handleUpdateStatus = async () => {
    if (!selectedUser) return;
    const newStatus = selectedUser.status === 'Aktif' ? 'Tidak Aktif' : 'Aktif';
    await updateUser(selectedUser.id, { status: newStatus });
    setIsStatusDialogOpen(false);
    setSelectedUser(null);
  }

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Manajemen Pengguna</CardTitle>
              <CardDescription>Lihat, filter, dan kelola semua pengguna terdaftar di platform.</CardDescription>
            </div>
            <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
              <div className="relative w-full sm:w-64">
                <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input
                  placeholder="Cari (Nama, Email)..."
                  className="pl-9 w-full"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  aria-label="Cari Pengguna"
                />
              </div>
              <div className="flex items-center gap-2">
                <Label htmlFor="role-filter" className="flex-shrink-0 text-sm">Peran:</Label>
                <Select id="role-filter" value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
                  <option value="all">Semua</option>
                  {Object.values(Role).map(r => <option key={r} value={r}>{r}</option>)}
                </Select>
              </div>
               <div className="flex items-center gap-2">
                <Label htmlFor="status-filter" className="flex-shrink-0 text-sm">Status:</Label>
                <Select id="status-filter" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                  <option value="all">Semua</option>
                  <option value="Aktif">Aktif</option>
                  <option value="Tidak Aktif">Tidak Aktif</option>
                </Select>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto border rounded-lg dark:border-slate-800">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Pengguna</TableHead>
                  <TableHead>Peran</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsers.length > 0 ? (
                  filteredUsers.map(user => (
                    <TableRow key={user.id}>
                      <TableCell>
                        <div className="font-medium">{user.name}</div>
                        <div className="text-sm text-slate-500 dark:text-slate-400">{user.email}</div>
                      </TableCell>
                      <TableCell>
                          <Badge variant="secondary" className={getRoleBadgeClass(user.role)}>{user.role}</Badge>
                      </TableCell>
                       <TableCell>
                          <Badge variant={getStatusVariant(user.status)}>{user.status}</Badge>
                      </TableCell>
                      <TableCell className="text-right">
                         <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon">
                                    <MoreHorizontalIcon className="h-4 w-4" />
                                    <span className="sr-only">Menu</span>
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent>
                                <DropdownMenuItem onSelect={() => openDetailDialog(user)}>Lihat Detail</DropdownMenuItem>
                                {!(user.id === currentUser?.id || protectedEmails.includes(user.email)) && (
                                  <>
                                    <DropdownMenuItem onSelect={() => openRoleDialog(user)}>Ubah Peran</DropdownMenuItem>
                                    <DropdownMenuItem onSelect={() => openStatusDialog(user)}>
                                        {user.status === 'Aktif' ? 'Nonaktifkan' : 'Aktifkan'} Akun
                                    </DropdownMenuItem>
                                  </>
                                )}
                            </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={4} className="h-24 text-center">
                      Tidak ada pengguna ditemukan.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Detail Dialog */}
      <Dialog isOpen={isDetailDialogOpen} onClose={() => setIsDetailDialogOpen(false)}>
        <DialogHeader>
            <DialogTitle>Detail Pengguna</DialogTitle>
            <DialogDescription>Informasi lengkap untuk {selectedUser?.name}.</DialogDescription>
        </DialogHeader>
        <DialogContent>
            {selectedUser && (
                <div className="space-y-4 py-2">
                    <div className="grid grid-cols-3 items-center gap-4">
                        <Label className="text-slate-500 dark:text-slate-400">Nama</Label>
                        <p className="col-span-2 font-medium">{selectedUser.name}</p>
                    </div>
                     <div className="grid grid-cols-3 items-center gap-4">
                        <Label className="text-slate-500 dark:text-slate-400">Email</Label>
                        <p className="col-span-2 font-medium">{selectedUser.email}</p>
                    </div>
                     <div className="grid grid-cols-3 items-center gap-4">
                        <Label className="text-slate-500 dark:text-slate-400">Peran</Label>
                        <p className="col-span-2 font-medium">{selectedUser.role}</p>
                    </div>
                     <div className="grid grid-cols-3 items-center gap-4">
                        <Label className="text-slate-500 dark:text-slate-400">Status</Label>
                        <p className="col-span-2 font-medium"><Badge variant={getStatusVariant(selectedUser.status)}>{selectedUser.status}</Badge></p>
                    </div>

                    {selectedUser.role === Role.CUSTOMER && (
                        <>
                             <div className="my-4 border-t dark:border-slate-700"></div>
                             <div className="grid grid-cols-3 items-center gap-4">
                                <Label className="text-slate-500 dark:text-slate-400">Usia</Label>
                                <p className="col-span-2 font-medium">{selectedUser.age || 'N/A'}</p>
                            </div>
                            <div className="grid grid-cols-3 items-center gap-4">
                                <Label className="text-slate-500 dark:text-slate-400">Jenis Kelamin</Label>
                                <p className="col-span-2 font-medium">{selectedUser.gender || 'N/A'}</p>
                            </div>
                            <div className="grid grid-cols-3 items-center gap-4">
                                <Label className="text-slate-500 dark:text-slate-400">Lokasi</Label>
                                <p className="col-span-2 font-medium">{[selectedUser.city, selectedUser.province, selectedUser.country].filter(Boolean).join(', ') || 'N/A'}</p>
                            </div>
                        </>
                    )}
                </div>
            )}
        </DialogContent>
         <DialogFooter>
            <Button variant="outline" onClick={() => setIsDetailDialogOpen(false)}>Tutup</Button>
        </DialogFooter>
      </Dialog>


      {/* Edit Role Dialog */}
      <Dialog isOpen={isRoleDialogOpen} onClose={() => setIsRoleDialogOpen(false)}>
        <DialogContent>
            <DialogHeader>
                <DialogTitle>Ubah Peran untuk {selectedUser?.name}</DialogTitle>
                <DialogDescription>Pilih peran baru untuk pengguna ini. Perubahan akan segera diterapkan.</DialogDescription>
            </DialogHeader>
            <div className="py-4">
                <Label htmlFor="new-role">Peran Baru</Label>
                <Select id="new-role" value={newRole} onChange={e => setNewRole(e.target.value as Role)}>
                     {Object.values(Role).map(r => <option key={r} value={r}>{r}</option>)}
                </Select>
            </div>
            <DialogFooter>
                <Button variant="outline" onClick={() => setIsRoleDialogOpen(false)}>Batal</Button>
                <Button onClick={handleUpdateRole}>Simpan Perubahan</Button>
            </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Change Status Dialog */}
      <Dialog isOpen={isStatusDialogOpen} onClose={() => setIsStatusDialogOpen(false)}>
        <DialogContent>
            <DialogHeader>
                <DialogTitle>Konfirmasi Perubahan Status</DialogTitle>
                <DialogDescription>
                    Apakah Anda yakin ingin <span className="font-bold">{selectedUser?.status === 'Aktif' ? 'menonaktifkan' : 'mengaktifkan'}</span> akun untuk <span className="font-bold">{selectedUser?.name}</span>?
                </DialogDescription>
            </DialogHeader>
             <DialogFooter>
                <Button variant="outline" onClick={() => setIsStatusDialogOpen(false)}>Batal</Button>
                <Button variant={selectedUser?.status === 'Aktif' ? 'destructive' : 'default'} onClick={handleUpdateStatus}>
                    Ya, {selectedUser?.status === 'Aktif' ? 'Nonaktifkan' : 'Aktifkan'}
                </Button>
            </DialogFooter>
        </DialogContent>
      </Dialog>

    </>
  );
};

export default UserManagement;