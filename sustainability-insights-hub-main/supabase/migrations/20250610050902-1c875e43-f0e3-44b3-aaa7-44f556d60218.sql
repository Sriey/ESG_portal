
-- Create enum types for roles and data statuses
CREATE TYPE app_role AS ENUM ('user', 'approver', 'admin');
CREATE TYPE entry_status AS ENUM ('pending', 'approved', 'rejected');
CREATE TYPE esg_category AS ENUM ('environmental', 'social', 'governance');

-- Users table (extends Supabase auth.users)
CREATE TABLE public.profiles (
  id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  first_name TEXT,
  last_name TEXT,
  email TEXT,
  role app_role NOT NULL DEFAULT 'user',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  PRIMARY KEY (id)
);

-- Sites table for dynamic site management
CREATE TABLE public.sites (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  location TEXT,
  description TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Parameters table for ESG metrics
CREATE TABLE public.parameters (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  category esg_category NOT NULL,
  unit TEXT NOT NULL,
  description TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Unit conversions table
CREATE TABLE public.unit_conversions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  from_unit TEXT NOT NULL,
  to_unit TEXT NOT NULL,
  conversion_factor DECIMAL(20,10) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Parameter entries table for data submissions
CREATE TABLE public.parameter_entries (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id),
  site_id UUID NOT NULL REFERENCES public.sites(id),
  parameter_id UUID NOT NULL REFERENCES public.parameters(id),
  value DECIMAL(20,4) NOT NULL,
  unit TEXT NOT NULL,
  reporting_month INTEGER NOT NULL CHECK (reporting_month >= 1 AND reporting_month <= 12),
  reporting_year INTEGER NOT NULL CHECK (reporting_year >= 2000),
  status entry_status NOT NULL DEFAULT 'pending',
  approved_by UUID REFERENCES auth.users(id),
  approved_at TIMESTAMP WITH TIME ZONE,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Audit logs table
CREATE TABLE public.audit_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id),
  action TEXT NOT NULL,
  table_name TEXT NOT NULL,
  record_id UUID,
  old_values JSONB,
  new_values JSONB,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.parameters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.unit_conversions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.parameter_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Create security definer function to check user roles
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = _user_id
      AND role = _role
  )
$$;

-- RLS Policies for profiles
CREATE POLICY "Users can view their own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Admins can view all profiles" ON public.profiles
  FOR SELECT USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update all profiles" ON public.profiles
  FOR UPDATE USING (public.has_role(auth.uid(), 'admin'));

-- RLS Policies for sites
CREATE POLICY "All authenticated users can view sites" ON public.sites
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Admins can manage sites" ON public.sites
  FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- RLS Policies for parameters
CREATE POLICY "All authenticated users can view parameters" ON public.parameters
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Admins can manage parameters" ON public.parameters
  FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- RLS Policies for unit conversions
CREATE POLICY "All authenticated users can view unit conversions" ON public.unit_conversions
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Admins can manage unit conversions" ON public.unit_conversions
  FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- RLS Policies for parameter entries
CREATE POLICY "Users can view their own entries" ON public.parameter_entries
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create entries" ON public.parameter_entries
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their pending entries" ON public.parameter_entries
  FOR UPDATE USING (auth.uid() = user_id AND status = 'pending');

CREATE POLICY "Approvers can view all entries" ON public.parameter_entries
  FOR SELECT USING (public.has_role(auth.uid(), 'approver') OR public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Approvers can update entry status" ON public.parameter_entries
  FOR UPDATE USING (public.has_role(auth.uid(), 'approver') OR public.has_role(auth.uid(), 'admin'));

-- RLS Policies for audit logs
CREATE POLICY "Admins can view audit logs" ON public.audit_logs
  FOR SELECT USING (public.has_role(auth.uid(), 'admin'));

-- Function to handle new user registration
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, first_name, last_name)
  VALUES (
    new.id,
    new.email,
    new.raw_user_meta_data ->> 'first_name',
    new.raw_user_meta_data ->> 'last_name'
  );
  RETURN new;
END;
$$;

-- Trigger for new user registration
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- Insert sample data
INSERT INTO public.sites (name, location, description) VALUES
  ('Manufacturing Plant A', 'Detroit, MI', 'Primary manufacturing facility'),
  ('Office Complex B', 'San Francisco, CA', 'Corporate headquarters'),
  ('Warehouse C', 'Houston, TX', 'Distribution center'),
  ('Research Lab D', 'Boston, MA', 'R&D facility');

INSERT INTO public.parameters (name, category, unit, description) VALUES
  ('Energy Consumption', 'environmental', 'kWh', 'Total electrical energy consumed'),
  ('Water Usage', 'environmental', 'Liters', 'Total water consumption'),
  ('Waste Generated', 'environmental', 'kg', 'Total waste produced'),
  ('CO2 Emissions', 'environmental', 'kg CO2', 'Carbon dioxide emissions'),
  ('Employee Training Hours', 'social', 'Hours', 'Total employee training time'),
  ('Safety Incidents', 'social', 'Count', 'Number of workplace safety incidents'),
  ('Board Diversity', 'governance', 'Percentage', 'Percentage of diverse board members'),
  ('Ethics Training Completion', 'governance', 'Percentage', 'Ethics training completion rate');

INSERT INTO public.unit_conversions (from_unit, to_unit, conversion_factor) VALUES
  ('kWh', 'MWh', 0.001),
  ('Liters', 'Gallons', 0.264172),
  ('kg', 'lbs', 2.20462),
  ('kg CO2', 'tons CO2', 0.001);
