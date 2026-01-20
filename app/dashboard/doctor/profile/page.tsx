'use client';

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";

export default function DoctorProfilePage() {
  const [profile, setProfile] = useState({
    specialty: "Cardiology",
    hospital: "",
    location: "",
    bio: ""
  });
  const [loading, setLoading] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    const fetchProfile = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase.from('doctors').select('*').eq('id', user.id).single();
      if (data) setProfile({
        specialty: data.specialty || "Cardiology",
        hospital: data.hospital || "",
        location: data.location || "",
        bio: data.bio || ""
      });
    };
    fetchProfile();
  }, []);

  const handleSave = async () => {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { error } = await supabase.from('doctors').update(profile).eq('id', user.id);
      if (error) alert(error.message);
      else alert("Profile updated successfully!");
    }
    setLoading(false);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
        <h3 className="text-xl font-bold text-slate-900 mb-6">Professional Profile</h3>
        
        <div className="space-y-6">
          <div className="flex items-center gap-6 pb-6 border-b border-slate-100">
            <div className="w-24 h-24 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400">
              <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
            </div>
            <button className="px-4 py-2 bg-blue-50 text-blue-600 rounded-lg font-medium hover:bg-blue-100 transition-all">
              Change Photo
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Specialty</label>
              <select 
                value={profile.specialty}
                onChange={(e) => setProfile({...profile, specialty: e.target.value})}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              >
                <option>Cardiology</option>
                <option>Pediatrics</option>
                <option>Neurology</option>
                <option>Dermatology</option>
                <option>General Practice</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Hospital Affiliation</label>
              <input
                type="text"
                value={profile.hospital}
                onChange={(e) => setProfile({...profile, hospital: e.target.value})}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                placeholder="City General Hospital"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Clinic Location</label>
              <input
                type="text"
                value={profile.location}
                onChange={(e) => setProfile({...profile, location: e.target.value})}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                placeholder="123 Medical Plaza, Suite 400, City, State"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Professional Bio</label>
              <textarea
                rows={4}
                value={profile.bio}
                onChange={(e) => setProfile({...profile, bio: e.target.value})}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                placeholder="Tell patients about your experience and approach to care..."
              />
            </div>
          </div>

          <div className="pt-4">
            <button 
              onClick={handleSave}
              disabled={loading}
              className="px-8 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 disabled:opacity-50"
            >
              {loading ? 'Saving...' : 'Save Profile Changes'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
