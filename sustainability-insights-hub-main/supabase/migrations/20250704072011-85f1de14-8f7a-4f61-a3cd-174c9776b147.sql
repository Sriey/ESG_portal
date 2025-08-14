-- First, let's insert the 12 production sites into the sites table
INSERT INTO public.sites (name, description, is_active) VALUES
('Corporate Office', 'Corporate headquarters and administrative center', true),
('Gagillapur FD', 'Gagillapur formulation development facility', true),
('Granules CZRO', 'Granules CZRO production facility', true),
('Granules LifeSciences', 'Granules LifeSciences production unit', true),
('Granules Pharmaceuticals Inc', 'Granules Pharmaceuticals Inc facility', true),
('Granules USA', 'Granules USA operations center', true),
('R&D Units', 'Research and development facilities', true),
('Unit -I Bonthapally', 'Bonthapally production unit I', true),
('Unit -II Bonthapally', 'Bonthapally production unit II', true),
('Unit -II Jeedimetla', 'Jeedimetla production unit II', true),
('Unit-IV Vizag', 'Vizag production unit IV', true),
('Unit V Vizag', 'Vizag production unit V', true);

-- Create user_site_assignments table for site-specific permissions
CREATE TABLE public.user_site_assignments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  site_id UUID NOT NULL REFERENCES public.sites(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, site_id)
);

-- Enable RLS on user_site_assignments
ALTER TABLE public.user_site_assignments ENABLE ROW LEVEL SECURITY;

-- RLS policies for user_site_assignments
CREATE POLICY "Users can view their own site assignments"
ON public.user_site_assignments
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Admins can manage all site assignments"
ON public.user_site_assignments
FOR ALL
TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role));

-- Update parameter_entries RLS policies for site-specific access
DROP POLICY IF EXISTS "Users can create entries" ON public.parameter_entries;
DROP POLICY IF EXISTS "Users can view their own entries" ON public.parameter_entries;
DROP POLICY IF EXISTS "Users can update their pending entries" ON public.parameter_entries;
DROP POLICY IF EXISTS "Approvers can view all entries" ON public.parameter_entries;
DROP POLICY IF EXISTS "Approvers can update entry status" ON public.parameter_entries;

-- New RLS policies for site-specific access
CREATE POLICY "Users can create entries for assigned sites"
ON public.parameter_entries
FOR INSERT
TO authenticated
WITH CHECK (
  auth.uid() = user_id AND 
  EXISTS (
    SELECT 1 FROM public.user_site_assignments 
    WHERE user_id = auth.uid() AND site_id = parameter_entries.site_id
  )
);

CREATE POLICY "Users can view entries for their assigned sites"
ON public.parameter_entries
FOR SELECT
TO authenticated
USING (
  (auth.uid() = user_id) OR 
  (has_role(auth.uid(), 'admin'::app_role)) OR
  (has_role(auth.uid(), 'approver'::app_role) AND EXISTS (
    SELECT 1 FROM public.user_site_assignments 
    WHERE user_id = auth.uid() AND site_id = parameter_entries.site_id
  ))
);

CREATE POLICY "Users can update their pending entries for assigned sites"
ON public.parameter_entries
FOR UPDATE
TO authenticated
USING (
  auth.uid() = user_id AND 
  status = 'pending'::entry_status AND
  EXISTS (
    SELECT 1 FROM public.user_site_assignments 
    WHERE user_id = auth.uid() AND site_id = parameter_entries.site_id
  )
);

CREATE POLICY "Approvers can update entries for their assigned sites"
ON public.parameter_entries
FOR UPDATE
TO authenticated
USING (
  (has_role(auth.uid(), 'admin'::app_role)) OR
  (has_role(auth.uid(), 'approver'::app_role) AND EXISTS (
    SELECT 1 FROM public.user_site_assignments 
    WHERE user_id = auth.uid() AND site_id = parameter_entries.site_id
  ))
);

-- Update sites RLS policies for site-specific access
DROP POLICY IF EXISTS "All authenticated users can view sites" ON public.sites;

CREATE POLICY "Users can view their assigned sites"
ON public.sites
FOR SELECT
TO authenticated
USING (
  has_role(auth.uid(), 'admin'::app_role) OR
  EXISTS (
    SELECT 1 FROM public.user_site_assignments 
    WHERE user_id = auth.uid() AND site_id = sites.id
  )
);