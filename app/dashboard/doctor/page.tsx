'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

export default function DoctorDashboard() {
  const [status, setStatus] = useState<string>('available');

  useEffect(() => {
    const fetchDoctorData = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Fetch current status
      const { data: docData } = await supabase
        .from('doctors')
        .select('status')
        .eq('id', user.id)
        .single();
      
      if (docData) setStatus(docData.status || 'available');
    };
    fetchDoctorData();
  }, []);

  const updateStatus = async (newStatus: string) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { error } = await supabase
      .from('doctors')
      .update({ status: newStatus })
      .eq('id', user.id);

    if (!error) setStatus(newStatus);
  };

  return (
    <div className="space-y-6">
      {/* Quick Status Card - Mirroring your HTML snippet */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between">
        <div>
          <h3 className="text-lg font-bold text-slate-900">Quick Status Update</h3>
          <p className="text-sm text-slate-500">Current: <span className="capitalize font-semibold text-blue-600">{status}</span></p>
        </div>
        <div className="flex gap-2">
          {['available', 'busy', 'on-leave'].map((s) => (
            <button
              key={s}
              onClick={() => updateStatus(s)}
              className={`px-4 py-2 rounded-lg text-xs font-bold uppercase transition-all ${
                status === s 
                ? 'bg-blue-600 text-white' 
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {s.replace('-', ' ')}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-slate-500 text-sm font-medium">Today's Appointments</h3>
          <p className="text-3xl font-bold text-slate-900 mt-2">8</p>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-slate-500 text-sm font-medium">Pending Requests</h3>
          <p className="text-3xl font-bold text-slate-900 mt-2">3</p>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-slate-500 text-sm font-medium">Total Patients</h3>
          <p className="text-3xl font-bold text-slate-900 mt-2">124</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
        <h3 className="text-lg font-bold text-slate-900 mb-4">Upcoming Appointments</h3>
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold">P</div>
                <div>
                  <p className="font-semibold text-slate-900">Patient Name {i}</p>
                  <p className="text-sm text-slate-500">General Checkup • 10:00 AM</p>
                </div>
              </div>
              <button className="px-4 py-2 text-sm font-medium text-blue-600 hover:bg-blue-100 rounded-lg transition-all">
                View Details
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
