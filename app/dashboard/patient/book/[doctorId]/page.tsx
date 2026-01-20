// ... existing code ...
  const [doctor, setDoctor] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    const fetchDoctor = async () => {
      const { data } = await supabase
        .from('doctors')
        .select('*, profiles:id (full_name)')
        .eq('id', params.doctorId)
        .single();
      
      setDoctor(data);
      setLoading(false);
    };
    fetchDoctor();
  }, [params.doctorId]);

  const handleBooking = async () => {
// ... existing code ...
      {step === 1 && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
          <div className="mb-8 pb-6 border-b border-slate-100">
            <h3 className="text-2xl font-bold text-slate-900">Book Appointment</h3>
            {doctor && (
              <p className="text-slate-500 mt-1">
                with <span className="font-bold text-blue-600">{doctor.profiles?.full_name}</span> • {doctor.specialty}
              </p>
            )}
          </div>
          
          <div className="space-y-8">
// ... existing code ...
      {step === 2 && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
          <h3 className="text-2xl font-bold text-slate-900 mb-6">Confirm Appointment</h3>
          <div className="bg-slate-50 rounded-2xl p-6 mb-8 space-y-4">
            <div className="flex justify-between">
              <span className="text-slate-500">Doctor</span>
              <span className="font-bold text-slate-900">{doctor?.profiles?.full_name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Specialty</span>
              <span className="font-bold text-slate-900">{doctor?.specialty}</span>
            </div>
// ... existing code ...
