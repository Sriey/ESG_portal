
-- Insert Environmental Parameters

-- 1.1 Energy Consumption
INSERT INTO public.parameters (name, category, subcategory, unit, description, factor) VALUES
('Total electricity consumption', 'environmental', 'Energy Consumption', 'kWh', 'Total electricity consumption', 0.0007),
('Electricity from renewable sources through PPA', 'environmental', 'Energy Consumption', 'kWh', 'Electricity from renewable sources through Power Purchase Agreement', 0.0003),
('Electricity from renewable sources from Rooftop', 'environmental', 'Energy Consumption', 'kWh', 'Electricity from renewable sources from rooftop installations', 0.0003);

-- 1.2 Fuel Emissions
INSERT INTO public.parameters (name, category, subcategory, unit, description, factor) VALUES
('Coal consumption', 'environmental', 'Fuel Emissions', 'MT', 'Coal consumption', 2.23),
('HSD (High-Speed Diesel) consumption', 'environmental', 'Fuel Emissions', 'KL', 'High-Speed Diesel consumption', 2.68),
('Furnace Oil consumption', 'environmental', 'Fuel Emissions', 'MT', 'Furnace Oil consumption', 3.12),
('Petrol consumption', 'environmental', 'Fuel Emissions', 'KL', 'Petrol consumption', 2.31);

-- 1.3 Air Emissions
INSERT INTO public.parameters (name, category, subcategory, unit, description, factor) VALUES
('Oxides of Nitrogen (NOx)', 'environmental', 'Air Emissions', 'MT', 'Oxides of Nitrogen emissions', 1.0),
('Sulfur Oxides (SOx)', 'environmental', 'Air Emissions', 'MT', 'Sulfur Oxides emissions', 1.0),
('Particulate Matter (PM)', 'environmental', 'Air Emissions', 'MT', 'Particulate Matter emissions', 1.0),
('Persistent Organic Pollutants (POP)', 'environmental', 'Air Emissions', 'MT', 'Persistent Organic Pollutants emissions', 1.0),
('Volatile Organic Compounds (VOC)', 'environmental', 'Air Emissions', 'MT', 'Volatile Organic Compounds emissions', 1.0),
('Hazardous Air Pollutants (HAP)', 'environmental', 'Air Emissions', 'MT', 'Hazardous Air Pollutants emissions', 1.0);

-- 1.4 Water & Wastewater Management
INSERT INTO public.parameters (name, category, subcategory, unit, description, factor) VALUES
('Total water withdrawal', 'environmental', 'Water & Wastewater Management', 'KL', 'Total water withdrawal', 0.001),
('Third-party water usage', 'environmental', 'Water & Wastewater Management', 'KL', 'Water usage from third parties', 0.001),
('Rainwater harvesting', 'environmental', 'Water & Wastewater Management', 'KL', 'Rainwater harvesting quantity', 0.0),
('Total wastewater generated (LTDS+HTDS)', 'environmental', 'Water & Wastewater Management', 'KL', 'Total wastewater generated including LTDS and HTDS', 0.002),
('Recycled wastewater', 'environmental', 'Water & Wastewater Management', 'KL', 'Recycled and reused wastewater', 0.0),
('Water discharged to third parties', 'environmental', 'Water & Wastewater Management', 'KL', 'Water discharged to third parties', 0.001);

-- 1.5 Waste Management
INSERT INTO public.parameters (name, category, subcategory, unit, description, factor) VALUES
('Hazardous waste disposed to landfill', 'environmental', 'Waste Management', 'MT', 'Hazardous waste disposed to landfill', 1.5),
('Hazardous waste incinerated', 'environmental', 'Waste Management', 'MT', 'Hazardous waste incinerated', 2.0),
('Hazardous waste co-processed', 'environmental', 'Waste Management', 'MT', 'Hazardous waste co-processed', 0.8),
('Total hazardous waste', 'environmental', 'Waste Management', 'MT', 'Total hazardous waste generated', 1.2),
('Plastic waste', 'environmental', 'Waste Management', 'MT', 'Plastic waste generated', 3.3),
('Non-hazardous waste', 'environmental', 'Waste Management', 'MT', 'Non-hazardous waste generated', 0.5),
('Bio-medical waste', 'environmental', 'Waste Management', 'MT', 'Bio-medical waste generated', 2.5),
('E-waste', 'environmental', 'Waste Management', 'MT', 'Electronic waste generated', 4.2),
('Waste oil', 'environmental', 'Waste Management', 'MT', 'Waste oil generated', 3.1),
('Total waste generated', 'environmental', 'Waste Management', 'MT', 'Total waste generated across all categories', 1.0);

-- 1.6 Fugitive Emissions
INSERT INTO public.parameters (name, category, subcategory, unit, description, factor) VALUES
('R22 Refrigerant gas consumed', 'environmental', 'Fugitive Emissions', 'kg', 'R22 Refrigerant gas consumed', 1.81),
('R32 Refrigerant gas consumed', 'environmental', 'Fugitive Emissions', 'kg', 'R32 Refrigerant gas consumed', 0.675),
('R410 Refrigerant gas consumed', 'environmental', 'Fugitive Emissions', 'kg', 'R410 Refrigerant gas consumed', 2.09),
('R134A Refrigerant gas consumed', 'environmental', 'Fugitive Emissions', 'kg', 'R134A Refrigerant gas consumed', 1.43),
('R514A Refrigerant gas consumed', 'environmental', 'Fugitive Emissions', 'kg', 'R514A Refrigerant gas consumed', 0.631),
('CO2 Refilled Qty', 'environmental', 'Fugitive Emissions', 'kg', 'CO2 refilled quantity', 1.0);

-- Insert Social Parameters

-- 2.1 Employment & Workforce
INSERT INTO public.parameters (name, category, subcategory, unit, description) VALUES
('Total number of employees', 'social', 'Employment & Workforce', 'Count', 'Total number of employees'),
('Number of male employees', 'social', 'Employment & Workforce', 'Count', 'Number of male employees'),
('Number of female employees', 'social', 'Employment & Workforce', 'Count', 'Number of female employees'),
('Number of new hires', 'social', 'Employment & Workforce', 'Count', 'Number of new hires'),
('Number of contract workers (male & female)', 'social', 'Employment & Workforce', 'Count', 'Number of contract workers including male and female'),
('Attrition (absolute number)', 'social', 'Employment & Workforce', 'Count', 'Attrition in absolute numbers');

-- 2.2 Employee Benefits
INSERT INTO public.parameters (name, category, subcategory, unit, description) VALUES
('Employees covered by health insurance', 'social', 'Employee Benefits', '%', 'Percentage of employees covered by health insurance'),
('Employees covered by accident insurance', 'social', 'Employee Benefits', '%', 'Percentage of employees covered by accident insurance'),
('Employees covered by maternity & paternity benefits', 'social', 'Employee Benefits', '%', 'Percentage of employees covered by maternity and paternity benefits'),
('Employees covered by PF (Provident Fund)', 'social', 'Employee Benefits', '%', 'Percentage of employees covered by Provident Fund'),
('Employees covered by gratuity', 'social', 'Employee Benefits', '%', 'Percentage of employees covered by gratuity'),
('Employees covered by ESI', 'social', 'Employee Benefits', '%', 'Percentage of employees covered by ESI');

-- 2.3 Wages & Compensation
INSERT INTO public.parameters (name, category, subcategory, unit, description) VALUES
('Median remuneration/salary for male employees', 'social', 'Wages & Compensation', 'INR/year', 'Median remuneration/salary for male employees per year'),
('Median remuneration/salary for female employees', 'social', 'Wages & Compensation', 'INR/year', 'Median remuneration/salary for female employees per year'),
('Gross wages paid to females as % of total wages paid', 'social', 'Wages & Compensation', '%', 'Gross wages paid to females as percentage of total wages paid'),
('Performance and career development reviews', 'social', 'Training & Development', '%', 'Percentage of employees receiving performance and career development reviews'),
('Training hours – GMP (Good Manufacturing Practices)', 'social', 'Training & Development', 'Man-Hours', 'Training hours for Good Manufacturing Practices'),
('Training hours – EHS (Environment, Health & Safety)', 'social', 'Training & Development', 'Man-Hours', 'Training hours for Environment, Health and Safety'),
('Other training hours (External Technical & Behavioral)', 'social', 'Training & Development', 'Man-Hours', 'Other training hours including external technical and behavioral training');

-- 2.4 Workplace Safety
INSERT INTO public.parameters (name, category, subcategory, unit, description) VALUES
('Number of reportable incidents – Employees', 'social', 'Workplace Safety', 'Count', 'Number of reportable incidents involving employees'),
('Number of reportable incidents – Workers', 'social', 'Workplace Safety', 'Count', 'Number of reportable incidents involving workers'),
('Total recordable work-related injuries – Employees', 'social', 'Workplace Safety', 'Count', 'Total recordable work-related injuries for employees'),
('Total recordable work-related injuries – Workers', 'social', 'Workplace Safety', 'Count', 'Total recordable work-related injuries for workers'),
('Number of fatalities – Employees', 'social', 'Workplace Safety', 'Count', 'Number of fatalities among employees'),
('Number of fatalities – Workers', 'social', 'Workplace Safety', 'Count', 'Number of fatalities among workers'),
('Man-hours worked – Employees', 'social', 'Workplace Safety', 'Man-Hours', 'Total man-hours worked by employees'),
('Man-hours worked – Workers', 'social', 'Workplace Safety', 'Man-Hours', 'Total man-hours worked by workers');

-- 2.5 Complaints & Grievances
INSERT INTO public.parameters (name, category, subcategory, unit, description) VALUES
('Number of workplace complaints', 'social', 'Complaints & Grievances', 'Count', 'Number of workplace complaints including health & safety, working conditions, discrimination, harassment, wages, etc.'),
('Number of consumer complaints', 'social', 'Complaints & Grievances', 'Count', 'Number of consumer complaints including data privacy, cybersecurity, product safety, etc.');

-- Insert Governance Parameters

-- 3.1 Board Composition & Diversity
INSERT INTO public.parameters (name, category, subcategory, unit, description) VALUES
('Number of board members', 'governance', 'Board Composition & Diversity', 'Count', 'Total number of board members'),
('Percentage of women on board', 'governance', 'Board Composition & Diversity', '%', 'Percentage of women on board'),
('Board members by age group', 'governance', 'Board Composition & Diversity', '%', 'Distribution of board members by age group'),
('Board members by experience level', 'governance', 'Board Composition & Diversity', '%', 'Distribution of board members by experience level');

-- 3.2 Cybersecurity & Data Privacy
INSERT INTO public.parameters (name, category, subcategory, unit, description) VALUES
('Number of data privacy or cybersecurity incidents', 'governance', 'Cybersecurity & Data Privacy', 'Count', 'Number of data privacy or cybersecurity incidents');

-- 3.3 Business Ethics & Compliance
INSERT INTO public.parameters (name, category, subcategory, unit, description) VALUES
('Number of corruption and bribery incidents', 'governance', 'Business Ethics & Compliance', 'Count', 'Number of corruption and bribery incidents'),
('Number of legal fines or penalties', 'governance', 'Business Ethics & Compliance', 'Count', 'Number of legal fines or penalties');
