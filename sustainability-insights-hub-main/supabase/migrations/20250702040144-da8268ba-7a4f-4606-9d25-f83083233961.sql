
-- First, drop the existing foreign key constraint
ALTER TABLE public.parameter_entries 
DROP CONSTRAINT parameter_entries_parameter_id_fkey;

-- Recreate the foreign key constraint with ON DELETE CASCADE
ALTER TABLE public.parameter_entries 
ADD CONSTRAINT parameter_entries_parameter_id_fkey 
FOREIGN KEY (parameter_id) 
REFERENCES public.parameters(id) 
ON DELETE CASCADE;
