'use client';

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function AdminDashboard() {
  const [stats, setStats] = useState({ users: 0, doctors: 0, bookings: 0 });
  const [recentActivity, setRecentActivity] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    const fetchAdminData = async () => {
      const [usersCount, doctorsCount, bookingsCount, activity] = await Promise.all([
        supabase.from('profiles').select('*', { count: 'exact', head: true }),
        supabase.from('doctors').select('*', { count: 'exact', head: true }),
        supabase.from('appointments').select('*', { count: 'exact', head: true }),
        supabase.from('appointments').select(`
          *,
          profiles:patient_id (full_name),
          doctors:doctor_id (profiles:id (full_name))
        `).order('created_at', { ascending: false }).limit(5)
      ]);

      setStats({
        users: usersCount.count || 0,
        doctors: doctorsCount.count || 0,
        bookings: bookingsCount.count || 0
      });
      setRecentActivity(activity.data || []);
      setLoading(false);
    };

    fetchAdminData();
  }, []);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-slate-500 text-sm font-medium">Total Users</h3>
          <p className="text-3xl font-bold text-slate-900 mt-2">{stats.users}</p>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-slate-500 text-sm font-medium">Active Doctors</h3>
          <p className="text-3xl font-bold text-slate-900 mt-2">{stats.doctors}</p>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-slate-500 text-sm font-medium">Total Bookings</h3>
          <p className="text-3xl font-bold text-slate-900 mt-2">{stats.bookings}</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center">
          <h3 className="text-lg font-bold text-slate-900">Recent Appointments</h3>
        </div>
        <table className="w-full text-left">
          <thead className="bg-slate-50 text-slate-500 text-sm">
            <tr>
              <th className="px-6 py-4 font-medium">Patient</th>
              <th className="px-6 py-4 font-medium">Doctor</th>
              <th className="px-6 py-4 font-medium">Date</th>
              <th className="px-6 py-4 font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {recentActivity.map((apt) => (
              <tr key={apt.id} className="hover:bg-slate-50 transition-all">
                <td className="px-6 py-4 font-medium text-slate-900">{apt.profiles?.full_name}</td>
                <td className="px-6 py-4 text-slate-600">{apt.doctors?.profiles?.full_name}</td>
                <td className="px-6 py-4 text-slate-500 text-sm">{apt.appointment_date}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                    apt.status === 'scheduled' ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-700'
                  }`}>
                    {apt.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
