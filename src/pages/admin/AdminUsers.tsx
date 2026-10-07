import React, { useEffect, useState } from 'react';
import { adminService } from '../../services/adminService';
import toast from 'react-hot-toast';
import { Loader2, Users as UsersIcon, Search, CheckCircle, XCircle } from 'lucide-react';

export default function AdminUsers() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const data = await adminService.getUsers();
      setUsers(data);
    } catch (error) {
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers = users.filter(u => 
    (u.first_name && u.first_name.toLowerCase().includes(search.toLowerCase())) ||
    (u.last_name && u.last_name.toLowerCase().includes(search.toLowerCase())) ||
    (u.email && u.email.toLowerCase().includes(search.toLowerCase()))
  );

  const handleExportCSV = () => {
    if (filteredUsers.length === 0) {
      toast.error('No users to export');
      return;
    }
    const headers = ['Name', 'Email', 'Phone', 'Role', 'Status', 'Joined Date'];
    const csvContent = [
      headers.join(','),
      ...filteredUsers.map((u: any) => 
        `"${u.first_name} ${u.last_name}","${u.email}","${u.phone || ''}","${u.role}","${u.is_verified ? 'Verified' : 'Unverified'}","${new Date(u.created_at).toLocaleDateString()}"`
      )
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `users_export_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out">
      <div className="flex flex-col sm:flex-row justify-between sm:items-end mb-10 gap-4">
        <div>
          <h1 className="text-4xl font-bold text-brand-brown font-serif tracking-tight mb-2">Customers</h1>
          <p className="text-brand-muted font-medium text-lg">View and manage registered users.</p>
        </div>
        <button 
          onClick={handleExportCSV}
          className="flex items-center px-4 py-2.5 text-sm font-bold text-brand-charcoal bg-brand-softwhite border border-brand-petal rounded-xl hover:bg-brand-blush hover:text-brand-strawberry transition-all duration-300 shadow-sm"
        >
          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
          Export CSV
        </button>
      </div>

      <div className="bg-white rounded-[2rem] shadow-boutique border border-brand-petal/50 overflow-hidden">
        <div className="p-6 border-b border-brand-petal/50 flex items-center justify-between bg-white">
          <div className="relative w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input 
              type="text" 
              placeholder="Search users..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-brand-blush outline-none"
            />
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-64">
            <Loader2 className="w-8 h-8 animate-spin text-brand-strawberry" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[800px]">
              <thead>
                <tr className="bg-brand-softwhite/50 text-brand-muted text-[11px] uppercase tracking-[0.15em] font-bold">
                  <th className="py-5 px-8">Name</th>
                  <th className="py-5 px-8">Email</th>
                  <th className="py-5 px-8">Phone</th>
                  <th className="py-5 px-8">Role</th>
                  <th className="py-5 px-8">Status</th>
                  <th className="py-5 px-8">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-petal/50">
                {filteredUsers.length > 0 ? (
                  filteredUsers.map((user) => (
                    <tr key={user.id} className="hover:bg-brand-blush/20 transition-colors duration-200">
                      <td className="py-5 px-8 text-sm font-bold text-brand-charcoal">
                        {user.first_name} {user.last_name}
                      </td>
                      <td className="py-4 px-6 text-sm text-slate-600">
                        {user.email}
                      </td>
                      <td className="py-4 px-6 text-sm text-slate-500">
                        {user.phone || '-'}
                      </td>
                      <td className="py-4 px-6 text-sm">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium capitalize
                          ${user.role === 'admin' ? 'bg-purple-50 text-purple-700' : 'bg-slate-100 text-slate-700'}`}>
                          {user.role}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-sm">
                        {user.is_verified ? (
                          <div className="flex items-center text-emerald-600 text-sm">
                            <CheckCircle className="w-4 h-4 mr-1.5" /> Verified
                          </div>
                        ) : (
                          <div className="flex items-center text-amber-600 text-sm">
                            <XCircle className="w-4 h-4 mr-1.5" /> Unverified
                          </div>
                        )}
                      </td>
                      <td className="py-4 px-6 text-sm text-slate-500">
                        {new Date(user.created_at).toLocaleDateString()}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-sm text-slate-500">
                      <div className="flex flex-col items-center justify-center">
                        <UsersIcon className="w-12 h-12 text-slate-200 mb-3" />
                        No users found.
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
