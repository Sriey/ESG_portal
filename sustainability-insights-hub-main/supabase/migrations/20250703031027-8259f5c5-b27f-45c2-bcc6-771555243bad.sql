
-- Add a unique constraint to prevent duplicate entries for the same parameter, site, month, and year
ALTER TABLE public.parameter_entries 
ADD CONSTRAINT unique_parameter_site_month_year 
UNIQUE (parameter_id, site_id, reporting_month, reporting_year);
