'use client';

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";

export default function PatientDashboard() {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [userName, setUserName] = useState("");
  const supabase = createClient();

  const fetchAppointments = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    setUserName(user.user_metadata.full_name || "User");

    const { data } = await supabase
      .from('appointments')
      .select(`
        *,
        doctors:doctor_id (
          specialty,
          profiles:id (full_name)
        )
      `)
      .eq('patient_id', user.id)
      .order('appointment_date', { ascending: true });

    setAppointments(data || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const cancelAppointment = async (id: string) => {
    if (!confirm("Are you sure you want to cancel this appointment?")) return;
    
    const { error } = await supabase
      .from('appointments')
      .update({ status: 'cancelled' })
      .eq('id', id);

    if (error) alert(error.message);
    else fetchAppointments();
  };

  return (
    <div className="space-y-6">
      <div className="bg-blue-600 rounded-2xl p-8 text-white">
        <h2 className="text-2xl font-bold">Hello, {userName}!</h2>
        <p className="mt-2 opacity-90">You have {appointments.filter(a => a.status === 'scheduled').length} upcoming appointments.</p>
        <Link href="/dashboard/patient/search" className="inline-block mt-6 px-6 py-3 bg-white text-blue-600 rounded-xl font-semibold hover:bg-blue-50 transition-all">
          Book New Appointment
        </Link>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
        <h3 className="text-lg font-bold text-slate-900 mb-4">My Appointments</h3>
        <div className="space-y-4">
          {loading ? (
            <p>Loading...</p>
          ) : appointments.length === 0 ? (
            <p className="text-slate-500">No appointments found.</p>
          ) : (
            appointments.map((apt) => (
              <div key={apt.id} className="p-4 border border-slate-100 rounded-xl flex justify-between items-center">
                <div>
                  <p className="font-semibold text-slate-900">{apt.doctors?.profiles?.full_name}</p>
                  <p className="text-sm text-slate-500">{apt.doctors?.specialty} • {apt.appointment_date} at {apt.appointment_time}</p>
                  <span className={`text-xs font-bold uppercase ${apt.status === 'cancelled' ? 'text-red-500' : 'text-blue-500'}`}>
                    {apt.status}
                  </span>
                </div>
                {apt.status === 'scheduled' && (
                  <button 
                    onClick={() => cancelAppointment(apt.id)}
                    className="text-sm font-medium text-red-500 hover:underline"
                  >
                    Cancel
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
