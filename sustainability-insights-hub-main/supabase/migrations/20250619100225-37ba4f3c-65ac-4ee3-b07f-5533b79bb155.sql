
-- Add factor column to parameters table
ALTER TABLE public.parameters 
ADD COLUMN factor DECIMAL(20,10) DEFAULT 1.0;

-- Update existing parameters with sample factors for demonstration
UPDATE public.parameters 
SET factor = CASE 
  WHEN name = 'Energy Consumption' THEN 0.5  -- kg CO2 per kWh
  WHEN name = 'Water Usage' THEN 0.0003      -- kg CO2 per Liter
  WHEN name = 'Waste Generated' THEN 2.5     -- kg CO2 per kg waste
  WHEN name = 'CO2 Emissions' THEN 1.0       -- already in CO2
  ELSE 0.0  -- No emissions for social/governance metrics
END;
