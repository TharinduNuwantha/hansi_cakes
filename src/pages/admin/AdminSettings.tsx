import React from 'react';
import { Save, Store, Mail, Phone, MapPin, Bell } from 'lucide-react';

export default function AdminSettings() {
  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 font-serif tracking-wide">Settings</h1>
          <p className="text-slate-500 mt-1">Manage your store preferences and configuration.</p>
        </div>
        <button className="flex items-center px-4 py-2.5 bg-brand-strawberry text-white rounded-xl hover:bg-brand-rose transition-colors font-medium shadow-sm shadow-brand-rose/20">
          <Save className="w-5 h-5 mr-2" />
          Save Changes
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Navigation Sidebar for Settings */}
        <div className="col-span-1 space-y-2">
          <button className="w-full flex items-center justify-between p-4 rounded-xl bg-white border border-brand-rose/20 text-brand-strawberry font-medium shadow-sm">
            <div className="flex items-center">
              <Store className="w-5 h-5 mr-3" /> Store Details
            </div>
          </button>
          <button className="w-full flex items-center justify-between p-4 rounded-xl bg-transparent border border-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-900 font-medium transition-colors">
            <div className="flex items-center">
              <Bell className="w-5 h-5 mr-3" /> Notifications
            </div>
          </button>
        </div>

        {/* Settings Form */}
        <div className="col-span-1 lg:col-span-2">
          <div className="bg-white rounded-2xl shadow-[0_2px_10px_rgba(0,0,0,0.02)] border border-brand-rose/20 p-8">
            <h2 className="text-lg font-bold text-slate-900 font-serif mb-6">Store Information</h2>
            
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Store Name</label>
                  <input 
                    type="text" 
                    defaultValue="Hansi Cakes"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-blush focus:border-brand-blush transition-all bg-slate-50 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Currency</label>
                  <select 
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-blush focus:border-brand-blush transition-all bg-slate-50 focus:bg-white"
                  >
                    <option value="LKR">LKR (Sri Lankan Rupee)</option>
                    <option value="USD">USD ($)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Contact Email</label>
                <div className="relative">
                  <Mail className="w-5 h-5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input 
                    type="email" 
                    defaultValue="contact@hansicakes.com"
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-blush focus:border-brand-blush transition-all bg-slate-50 focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Contact Phone</label>
                <div className="relative">
                  <Phone className="w-5 h-5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input 
                    type="tel" 
                    defaultValue="+94 77 123 4567"
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-blush focus:border-brand-blush transition-all bg-slate-50 focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Store Address</label>
                <div className="relative">
                  <MapPin className="w-5 h-5 text-slate-400 absolute left-3 top-3" />
                  <textarea 
                    rows={3}
                    defaultValue="123 Bakery Street, Colombo, Sri Lanka"
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-blush focus:border-brand-blush transition-all bg-slate-50 focus:bg-white resize-none"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
