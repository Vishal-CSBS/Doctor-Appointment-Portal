BEGIN;

-- Create profiles table
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
    full_name TEXT,
    role TEXT CHECK (role IN ('patient', 'doctor', 'admin')) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create doctors table
CREATE TABLE IF NOT EXISTS public.doctors (
    id UUID REFERENCES public.profiles(id) ON DELETE CASCADE PRIMARY KEY,
    specialty TEXT,
    hospital TEXT,
    location TEXT,
    bio TEXT,
    status TEXT DEFAULT 'available' CHECK (status IN ('available', 'busy', 'on-leave')),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create availability table (weekly schedule)
CREATE TABLE IF NOT EXISTS public.availability (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    doctor_id UUID REFERENCES public.doctors(id) ON DELETE CASCADE NOT NULL,
    day_of_week INTEGER CHECK (day_of_week BETWEEN 0 AND 6), -- 0 is Sunday
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    is_active BOOLEAN DEFAULT true,
    UNIQUE(doctor_id, day_of_week)
);

-- Create appointments table
CREATE TABLE IF NOT EXISTS public.appointments (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    doctor_id UUID REFERENCES public.doctors(id) ON DELETE CASCADE NOT NULL,
    patient_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    appointment_date DATE NOT NULL,
    appointment_time TIME NOT NULL,
    status TEXT DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'completed', 'cancelled')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.doctors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.availability ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;

-- RLS Policies
-- Profiles: Users can read all profiles (to see doctor names), but only update their own
CREATE POLICY "Public profiles are viewable by everyone" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- Doctors: Viewable by everyone, updateable by the doctor themselves
CREATE POLICY "Doctors are viewable by everyone" ON public.doctors FOR SELECT USING (true);
CREATE POLICY "Doctors can update own record" ON public.doctors FOR UPDATE USING (auth.uid() = id);

-- Availability: Viewable by everyone, updateable by the doctor
CREATE POLICY "Availability viewable by everyone" ON public.availability FOR SELECT USING (true);
CREATE POLICY "Doctors can manage own availability" ON public.availability FOR ALL USING (auth.uid() = doctor_id);

-- Appointments: 
-- Patients can see their own appointments
-- Doctors can see appointments booked with them
-- Admins can see everything
CREATE POLICY "Users can view own appointments" ON public.appointments FOR SELECT USING (
    auth.uid() = patient_id OR 
    auth.uid() = doctor_id OR 
    (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'admin'
);

CREATE POLICY "Patients can book appointments" ON public.appointments FOR INSERT WITH CHECK (
    auth.uid() = patient_id AND 
    (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'patient'
);

CREATE POLICY "Users can update own appointments" ON public.appointments FOR UPDATE USING (
    auth.uid() = patient_id OR 
    auth.uid() = doctor_id OR 
    (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'admin'
);

COMMIT;