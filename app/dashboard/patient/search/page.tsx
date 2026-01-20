'use client';

import { useState, useEffect } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function PatientSearchPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [specialty, setSpecialty] = useState("All");
  const [doctors, setDoctors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    const fetchDoctors = async () => {
      setLoading(true);
      let query = supabase
        .from('doctors')
        .select(`
          *,
          profiles:id (full_name)
        `);

      if (specialty !== "All") {
        query = query.eq('specialty', specialty);
      }

      const { data } = await query;
      setDoctors(data || []);
      setLoading(false);
    };

    fetchDoctors();
  }, [specialty]);

  const filteredDoctors = doctors.filter(doc => 
    doc.profiles?.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    doc.location?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8">
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
        <h3 className="text-2xl font-bold text-slate-900 mb-6">Find a Specialist</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative">
            <svg className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
            <input
              type="text"
              placeholder="Search by name or city..."
              className="w-full pl-12 pr-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <select 
            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
            value={specialty}
            onChange={(e) => setSpecialty(e.target.value)}
          >
            <option value="All">All Specialties</option>
            <option>Cardiology</option>
            <option>Neurology</option>
            <option>Pediatrics</option>
            <option>Dermatology</option>
          </select>
          <button className="bg-blue-600 text-white px-8 py-3 rounded-xl font-semibold hover:bg-blue-700 transition-all">
            Search
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {loading ? (
          <p className="text-slate-500">Finding doctors...</p>
        ) : filteredDoctors.length === 0 ? (
          <p className="text-slate-500">No doctors found matching your criteria.</p>
        ) : (
          filteredDoctors.map((doc) => (
            <div key={doc.id} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex gap-6">
              <div className="flex-1">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="text-lg font-bold text-slate-900">{doc.profiles?.full_name}</h4>
                    <p className="text-blue-600 font-medium text-sm">{doc.specialty || 'General Practice'}</p>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                    doc.status === 'available' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                  }`}>
                    {doc.status}
                  </span>
                </div>
                <div className="mt-4 space-y-1 text-sm text-slate-500">
                  <p className="flex items-center gap-2">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-7h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
                    {doc.hospital || 'Private Clinic'}
                  </p>
                </div>
                <div className="mt-6">
                  {doc.status === 'available' ? (
                    <Link 
                      href={`/dashboard/patient/book/${doc.id}`}
                      className="block text-center py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-all shadow-md shadow-blue-100"
                    >
                      Book Appointment
                    </Link>
                  ) : (
                    <button 
                      disabled
                      className="w-full py-2 bg-slate-100 text-slate-400 rounded-lg font-semibold cursor-not-allowed"
                    >
                      Currently {doc.status.replace('-', ' ')}
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
