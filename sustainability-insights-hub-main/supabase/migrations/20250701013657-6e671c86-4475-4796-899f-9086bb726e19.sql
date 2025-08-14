
-- Add subcategory column to parameters table
ALTER TABLE public.parameters ADD COLUMN subcategory text;

-- Update existing parameters with subcategories based on the provided structure
-- Environmental Parameters
UPDATE public.parameters 
SET subcategory = 'Energy Consumption' 
WHERE category = 'environmental' 
AND name IN (
  'Total electricity consumption',
  'Electricity from renewable sources through PPA',
  'Electricity from renewable sources from Rooftop'
);

UPDATE public.parameters 
SET subcategory = 'Fuel Emissions' 
WHERE category = 'environmental' 
AND name IN (
  'Coal consumption',
  'HSD (High-Speed Diesel) consumption',
  'Furnace Oil consumption',
  'Petrol consumption'
);

UPDATE public.parameters 
SET subcategory = 'Air Emissions' 
WHERE category = 'environmental' 
AND name IN (
  'Oxides of Nitrogen (NOx)',
  'Sulfur Oxides (SOx)',
  'Particulate Matter (PM)',
  'Persistent Organic Pollutants (POP)',
  'Volatile Organic Compounds (VOC)',
  'Hazardous Air Pollutants (HAP)'
);

UPDATE public.parameters 
SET subcategory = 'Water & Wastewater Management' 
WHERE category = 'environmental' 
AND name IN (
  'Total water withdrawal',
  'Third-party water usage',
  'Rainwater harvesting',
  'Total wastewater generated (LTDS+HTDS)',
  'Recycled wastewater',
  'Water discharged to third parties'
);

UPDATE public.parameters 
SET subcategory = 'Waste Management' 
WHERE category = 'environmental' 
AND name IN (
  'Hazardous waste disposed to landfill',
  'Hazardous waste incinerated',
  'Hazardous waste co-processed',
  'Total hazardous waste',
  'Plastic waste',
  'Non-hazardous waste',
  'Bio-medical waste',
  'E-waste',
  'Waste oil',
  'Total waste generated'
);

UPDATE public.parameters 
SET subcategory = 'Fugitive Emissions' 
WHERE category = 'environmental' 
AND name IN (
  'R22 Refrigerant gas consumed',
  'R32 Refrigerant gas consumed',
  'R410 Refrigerant gas consumed',
  'R134A Refrigerant gas consumed',
  'R514A Refrigerant gas consumed',
  'CO2 Refilled Qty'
);

-- Social Parameters
UPDATE public.parameters 
SET subcategory = 'Employment & Workforce' 
WHERE category = 'social' 
AND name IN (
  'Total number of employees',
  'Number of male employees',
  'Number of female employees',
  'Number of new hires',
  'Number of contract workers (male & female)',
  'Attrition (absolute number)'
);

UPDATE public.parameters 
SET subcategory = 'Employee Benefits' 
WHERE category = 'social' 
AND name IN (
  'Employees covered by health insurance',
  'Employees covered by accident insurance',
  'Employees covered by maternity & paternity benefits',
  'Employees covered by PF (Provident Fund)',
  'Employees covered by gratuity',
  'Employees covered by ESI'
);

UPDATE public.parameters 
SET subcategory = 'Wages & Compensation' 
WHERE category = 'social' 
AND name IN (
  'Median remuneration/salary for male employees',
  'Median remuneration/salary for female employees',
  'Gross wages paid to females as a % of total wages paid'
);

UPDATE public.parameters 
SET subcategory = 'Training & Development' 
WHERE category = 'social' 
AND name IN (
  'Performance and career development reviews',
  'Training hours – GMP (Good Manufacturing Practices)',
  'Training hours – EHS (Environment, Health & Safety)',
  'Other training hours (External Technical & Behavioral)'
);

UPDATE public.parameters 
SET subcategory = 'Workplace Safety' 
WHERE category = 'social' 
AND name IN (
  'Number of reportable incidents – Employees',
  'Number of reportable incidents – Workers',
  'Total recordable work-related injuries – Employees',
  'Total recordable work-related injuries – Workers',
  'Number of fatalities – Employees',
  'Number of fatalities – Workers',
  'Man-hours worked – Employees',
  'Man-hours worked – Workers'
);

UPDATE public.parameters 
SET subcategory = 'Complaints & Grievances' 
WHERE category = 'social' 
AND name IN (
  'Number of workplace complaints',
  'Number of consumer complaints'
);

-- Governance Parameters
UPDATE public.parameters 
SET subcategory = 'Board Composition & Diversity' 
WHERE category = 'governance' 
AND name IN (
  'Number of board members',
  'Percentage of women on board',
  'Board members by age group',
  'Board members by experience level'
);

UPDATE public.parameters 
SET subcategory = 'Cybersecurity & Data Privacy' 
WHERE category = 'governance' 
AND name IN (
  'Number of data privacy or cybersecurity incidents'
);

UPDATE public.parameters 
SET subcategory = 'Business Ethics & Compliance' 
WHERE category = 'governance' 
AND name IN (
  'Number of corruption and bribery incidents',
  'Number of legal fines or penalties'
);

-- Set factors to NULL for social and governance parameters
UPDATE public.parameters 
SET factor = NULL 
WHERE category IN ('social', 'governance');

-- Insert new parameters with proper subcategories and units
-- Environmental Parameters
INSERT INTO public.parameters (name, category, subcategory, unit, description, factor, is_active) VALUES
-- Energy Consumption
('Total electricity consumption', 'environmental', 'Energy Consumption', 'kWh', 'Total electricity consumption', 0.8, true),
('Electricity from renewable sources through PPA', 'environmental', 'Energy Consumption', 'kWh', 'Electricity from renewable sources through PPA', 0.0, true),
('Electricity from renewable sources from Rooftop', 'environmental', 'Energy Consumption', 'kWh', 'Electricity from renewable sources from Rooftop', 0.0, true),

-- Fuel Emissions
('Coal consumption', 'environmental', 'Fuel Emissions', 'MT', 'Coal consumption', 2420.0, true),
('HSD (High-Speed Diesel) consumption', 'environmental', 'Fuel Emissions', 'KL', 'HSD (High-Speed Diesel) consumption', 2687.0, true),
('Furnace Oil consumption', 'environmental', 'Fuel Emissions', 'MT', 'Furnace Oil consumption', 3114.0, true),
('Petrol consumption', 'environmental', 'Fuel Emissions', 'KL', 'Petrol consumption', 2296.0, true),

-- Air Emissions
('Oxides of Nitrogen (NOx)', 'environmental', 'Air Emissions', 'MT', 'Oxides of Nitrogen (NOx)', 1.0, true),
('Sulfur Oxides (SOx)', 'environmental', 'Air Emissions', 'MT', 'Sulfur Oxides (SOx)', 1.0, true),
('Particulate Matter (PM)', 'environmental', 'Air Emissions', 'MT', 'Particulate Matter (PM)', 1.0, true),
('Persistent Organic Pollutants (POP)', 'environmental', 'Air Emissions', 'MT', 'Persistent Organic Pollutants (POP)', 1.0, true),
('Volatile Organic Compounds (VOC)', 'environmental', 'Air Emissions', 'MT', 'Volatile Organic Compounds (VOC)', 1.0, true),
('Hazardous Air Pollutants (HAP)', 'environmental', 'Air Emissions', 'MT', 'Hazardous Air Pollutants (HAP)', 1.0, true),

-- Water & Wastewater Management
('Total water withdrawal', 'environmental', 'Water & Wastewater Management', 'KL', 'Total water withdrawal', 0.001, true),
('Third-party water usage', 'environmental', 'Water & Wastewater Management', 'KL', 'Third-party water usage', 0.001, true),
('Rainwater harvesting', 'environmental', 'Water & Wastewater Management', 'KL', 'Rainwater harvesting', 0.0, true),
('Total wastewater generated (LTDS+HTDS)', 'environmental', 'Water & Wastewater Management', 'KL', 'Total wastewater generated (LTDS+HTDS)', 0.001, true),
('Recycled wastewater', 'environmental', 'Water & Wastewater Management', 'KL', 'Recycled wastewater', 0.0, true),
('Water discharged to third parties', 'environmental', 'Water & Wastewater Management', 'KL', 'Water discharged to third parties', 0.001, true),

-- Waste Management
('Hazardous waste disposed to landfill', 'environmental', 'Waste Management', 'MT', 'Hazardous waste disposed to landfill', 1.0, true),
('Hazardous waste incinerated', 'environmental', 'Waste Management', 'MT', 'Hazardous waste incinerated', 1.0, true),
('Hazardous waste co-processed', 'environmental', 'Waste Management', 'MT', 'Hazardous waste co-processed', 1.0, true),
('Total hazardous waste', 'environmental', 'Waste Management', 'MT', 'Total hazardous waste', 1.0, true),
('Plastic waste', 'environmental', 'Waste Management', 'MT', 'Plastic waste', 1.0, true),
('Non-hazardous waste', 'environmental', 'Waste Management', 'MT', 'Non-hazardous waste', 0.5, true),
('Bio-medical waste', 'environmental', 'Waste Management', 'MT', 'Bio-medical waste', 1.0, true),
('E-waste', 'environmental', 'Waste Management', 'MT', 'E-waste', 1.0, true),
('Waste oil', 'environmental', 'Waste Management', 'MT', 'Waste oil', 3.0, true),
('Total waste generated', 'environmental', 'Waste Management', 'MT', 'Total waste generated', 0.8, true),

-- Fugitive Emissions
('R22 Refrigerant gas consumed', 'environmental', 'Fugitive Emissions', 'kg', 'R22 Refrigerant gas consumed', 1810.0, true),
('R32 Refrigerant gas consumed', 'environmental', 'Fugitive Emissions', 'kg', 'R32 Refrigerant gas consumed', 675.0, true),
('R410 Refrigerant gas consumed', 'environmental', 'Fugitive Emissions', 'kg', 'R410 Refrigerant gas consumed', 2088.0, true),
('R134A Refrigerant gas consumed', 'environmental', 'Fugitive Emissions', 'kg', 'R134A Refrigerant gas consumed', 1430.0, true),
('R514A Refrigerant gas consumed', 'environmental', 'Fugitive Emissions', 'kg', 'R514A Refrigerant gas consumed', 631.0, true),
('CO2 Refilled Qty', 'environmental', 'Fugitive Emissions', 'kg', 'CO2 Refilled Qty', 1.0, true),

-- Social Parameters
-- Employment & Workforce
('Total number of employees', 'social', 'Employment & Workforce', 'Count', 'Total number of employees', NULL, true),
('Number of male employees', 'social', 'Employment & Workforce', 'Count', 'Number of male employees', NULL, true),
('Number of female employees', 'social', 'Employment & Workforce', 'Count', 'Number of female employees', NULL, true),
('Number of new hires', 'social', 'Employment & Workforce', 'Count', 'Number of new hires', NULL, true),
('Number of contract workers (male & female)', 'social', 'Employment & Workforce', 'Count', 'Number of contract workers (male & female)', NULL, true),
('Attrition (absolute number)', 'social', 'Employment & Workforce', 'Count', 'Attrition (absolute number)', NULL, true),

-- Employee Benefits
('Employees covered by health insurance', 'social', 'Employee Benefits', '%', 'Employees covered by health insurance (%)', NULL, true),
('Employees covered by accident insurance', 'social', 'Employee Benefits', '%', 'Employees covered by accident insurance (%)', NULL, true),
('Employees covered by maternity & paternity benefits', 'social', 'Employee Benefits', '%', 'Employees covered by maternity & paternity benefits (%)', NULL, true),
('Employees covered by PF (Provident Fund)', 'social', 'Employee Benefits', '%', 'Employees covered by PF (Provident Fund) (%)', NULL, true),
('Employees covered by gratuity', 'social', 'Employee Benefits', '%', 'Employees covered by gratuity (%)', NULL, true),
('Employees covered by ESI', 'social', 'Employee Benefits', '%', 'Employees covered by ESI (%)', NULL, true),

-- Wages & Compensation
('Median remuneration/salary for male employees', 'social', 'Wages & Compensation', 'INR/year', 'Median remuneration/salary for male employees (INR/year)', NULL, true),
('Median remuneration/salary for female employees', 'social', 'Wages & Compensation', 'INR/year', 'Median remuneration/salary for female employees (INR/year)', NULL, true),
('Gross wages paid to females as a % of total wages paid', 'social', 'Wages & Compensation', '%', 'Gross wages paid to females as a % of total wages paid (%)', NULL, true),

-- Training & Development
('Performance and career development reviews', 'social', 'Training & Development', '%', 'Performance and career development reviews (%)', NULL, true),
('Training hours – GMP (Good Manufacturing Practices)', 'social', 'Training & Development', 'Man-Hours', 'Training hours – GMP (Good Manufacturing Practices) (Man-Hours)', NULL, true),
('Training hours – EHS (Environment, Health & Safety)', 'social', 'Training & Development', 'Man-Hours', 'Training hours – EHS (Environment, Health & Safety) (Man-Hours)', NULL, true),
('Other training hours (External Technical & Behavioral)', 'social', 'Training & Development', 'Man-Hours', 'Other training hours (External Technical & Behavioral) (Man-Hours)', NULL, true),

-- Workplace Safety
('Number of reportable incidents – Employees', 'social', 'Workplace Safety', 'Count', 'Number of reportable incidents – Employees', NULL, true),
('Number of reportable incidents – Workers', 'social', 'Workplace Safety', 'Count', 'Number of reportable incidents – Workers', NULL, true),
('Total recordable work-related injuries – Employees', 'social', 'Workplace Safety', 'Count', 'Total recordable work-related injuries – Employees', NULL, true),
('Total recordable work-related injuries – Workers', 'social', 'Workplace Safety', 'Count', 'Total recordable work-related injuries – Workers', NULL, true),
('Number of fatalities – Employees', 'social', 'Workplace Safety', 'Count', 'Number of fatalities – Employees', NULL, true),
('Number of fatalities – Workers', 'social', 'Workplace Safety', 'Count', 'Number of fatalities – Workers', NULL, true),
('Man-hours worked – Employees', 'social', 'Workplace Safety', 'Man-Hours', 'Man-hours worked – Employees (Man-Hours)', NULL, true),
('Man-hours worked – Workers', 'social', 'Workplace Safety', 'Man-Hours', 'Man-hours worked – Workers (Man-Hours)', NULL, true),

-- Complaints & Grievances
('Number of workplace complaints', 'social', 'Complaints & Grievances', 'Count', 'Number of workplace complaints (Health & Safety, Working Conditions, Discrimination, Harassment, Wages, etc.)', NULL, true),
('Number of consumer complaints', 'social', 'Complaints & Grievances', 'Count', 'Number of consumer complaints (Data privacy, Cybersecurity, Product safety, etc.)', NULL, true),

-- Governance Parameters
-- Board Composition & Diversity
('Number of board members', 'governance', 'Board Composition & Diversity', 'Count', 'Number of board members', NULL, true),
('Percentage of women on board', 'governance', 'Board Composition & Diversity', '%', 'Percentage of women on board (%)', NULL, true),
('Board members by age group', 'governance', 'Board Composition & Diversity', '%', 'Board members by age group (%)', NULL, true),
('Board members by experience level', 'governance', 'Board Composition & Diversity', '%', 'Board members by experience level (%)', NULL, true),

-- Cybersecurity & Data Privacy
('Number of data privacy or cybersecurity incidents', 'governance', 'Cybersecurity & Data Privacy', 'Count', 'Number of data privacy or cybersecurity incidents', NULL, true),

-- Business Ethics & Compliance
('Number of corruption and bribery incidents', 'governance', 'Business Ethics & Compliance', 'Count', 'Number of corruption and bribery incidents', NULL, true),
('Number of legal fines or penalties', 'governance', 'Business Ethics & Compliance', 'Count', 'Number of legal fines or penalties', NULL, true);
