'use client';

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";

export default function DoctorSchedulePage() {
  const [status, setStatus] = useState<'available' | 'busy' | 'on-leave'>('available');
  const [loading, setLoading] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    const fetchStatus = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase.from('doctors').select('status').eq('id', user.id).single();
      if (data) setStatus(data.status as any);
    };
    fetchStatus();
  }, []);

  const updateStatus = async (newStatus: typeof status) => {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      await supabase.from('doctors').update({ status: newStatus }).eq('id', user.id);
      setStatus(newStatus);
    }
    setLoading(false);
  };

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <div>
          <h3 className="text-xl font-bold text-slate-900">Current Status</h3>
          <p className="text-slate-500 text-sm">Update your real-time availability for patients</p>
        </div>
        <div className="flex p-1 bg-slate-100 rounded-xl">
          {(['available', 'busy', 'on-leave'] as const).map((s) => (
            <button
              key={s}
              disabled={loading}
              onClick={() => updateStatus(s)}
              className={`px-6 py-2 text-sm font-medium rounded-lg capitalize transition-all ${
                status === s 
                  ? s === 'available' ? 'bg-green-500 text-white shadow-sm' :
                    s === 'busy' ? 'bg-amber-500 text-white shadow-sm' :
                    'bg-red-500 text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {s.replace('-', ' ')}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
        <div className="flex items-center justify-between mb-8">
          <h3 className="text-xl font-bold text-slate-900">Weekly Availability</h3>
          <button className="text-blue-600 font-medium hover:underline">Copy to all days</button>
        </div>

        <div className="space-y-6">
          {days.map((day) => (
            <div key={day} className="flex flex-col md:flex-row md:items-center gap-4 p-4 rounded-xl border border-slate-50 hover:bg-slate-50 transition-all">
              <div className="w-32">
                <span className="font-bold text-slate-700">{day}</span>
              </div>
              <div className="flex-1 flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <input type="time" defaultValue="09:00" className="px-3 py-2 rounded-lg border border-slate-200 outline-none focus:ring-2 focus:ring-blue-500" />
                  <span className="text-slate-400">to</span>
                  <input type="time" defaultValue="17:00" className="px-3 py-2 rounded-lg border border-slate-200 outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div className="flex items-center gap-2 ml-auto">
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" defaultChecked className="sr-only peer" />
                    <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                    <span className="ml-3 text-sm font-medium text-slate-600">Active</span>
                  </label>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-10 pt-6 border-t border-slate-100">
          <button className="px-8 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-all shadow-lg shadow-blue-100">
            Update Weekly Schedule
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
        <h3 className="text-xl font-bold text-slate-900 mb-6">Specific Date Exceptions</h3>
        <p className="text-slate-500 mb-6">Mark specific dates as unavailable (e.g., holidays or personal time)</p>
        <div className="flex gap-4">
          <input type="date" className="px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-blue-500" />
          <button className="px-6 py-3 bg-slate-100 text-slate-700 rounded-xl font-semibold hover:bg-slate-200 transition-all">
            Add Exception
          </button>
        </div>
      </div>
    </div>
  );
}
