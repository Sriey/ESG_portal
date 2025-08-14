-- Create table for year-wise parameter factors
CREATE TABLE public.parameter_factors (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  parameter_id UUID NOT NULL REFERENCES public.parameters(id) ON DELETE CASCADE,
  year INTEGER NOT NULL,
  factor NUMERIC NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(parameter_id, year)
);

-- Enable RLS
ALTER TABLE public.parameter_factors ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "All authenticated users can view parameter factors" 
ON public.parameter_factors 
FOR SELECT 
USING (true);

CREATE POLICY "Admins can manage parameter factors" 
ON public.parameter_factors 
FOR ALL 
USING (has_role(auth.uid(), 'admin'::app_role));

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_parameter_factors_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_parameter_factors_updated_at
  BEFORE UPDATE ON public.parameter_factors
  FOR EACH ROW
  EXECUTE FUNCTION public.update_parameter_factors_updated_at();

-- Migrate existing factors to the new table for current year
INSERT INTO public.parameter_factors (parameter_id, year, factor)
SELECT id, EXTRACT(YEAR FROM NOW())::INTEGER, factor
FROM public.parameters
WHERE factor IS NOT NULL;