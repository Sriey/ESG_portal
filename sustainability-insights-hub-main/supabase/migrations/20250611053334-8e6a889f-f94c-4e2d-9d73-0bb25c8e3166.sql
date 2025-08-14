
-- Clear existing sample data and add your specific sites
DELETE FROM public.sites;
DELETE FROM public.parameters;

-- Insert your specific sites
INSERT INTO public.sites (name, location, description) VALUES
  ('Unit-I Bonthapally', 'Bonthapally, India', 'Manufacturing Unit I'),
  ('Unit-II Jeedimetla', 'Jeedimetla, India', 'Manufacturing Unit II'),
  ('Unit-III Bonthapally', 'Bonthapally, India', 'Manufacturing Unit III'),
  ('Unit-IV Vizag', 'Vizag, India', 'Manufacturing Unit IV'),
  ('Unit-V Vizag', 'Vizag, India', 'Manufacturing Unit V'),
  ('Gagillapur FD', 'Gagillapur, India', 'Formulation Development'),
  ('Corporate Office', 'India', 'Corporate Headquarters'),
  ('R&D Units', 'India', 'Research & Development Facility'),
  ('Granules CZRO (Subsidiary)', 'Czech Republic', 'Subsidiary Operations'),
  ('Granules USA (GUSA - Subsidiary)', 'USA', 'US Subsidiary'),
  ('Granules Pharmaceuticals Inc. (GPI - Subsidiary)', 'USA', 'Pharmaceutical Subsidiary'),
  ('Granules Lifesciences (GLS - Subsidiary)', 'India', 'Life Sciences Subsidiary');

-- Insert Environmental Parameters - Energy Consumption
INSERT INTO public.parameters (name, category, unit, description) VALUES
  ('Electricity from Grid', 'environmental', 'kWh', 'Grid electricity consumption'),
  ('Renewable Electricity via PPA', 'environmental', 'kWh', 'Power Purchase Agreement renewable electricity'),
  ('Renewable Electricity via Rooftop Solar', 'environmental', 'kWh', 'Rooftop solar electricity generation'),
  ('Coal Consumption', 'environmental', 'MT', 'Coal consumption in metric tons'),
  ('HSD Consumption', 'environmental', 'KL', 'High-Speed Diesel consumption in kiloliters'),
  ('Furnace Oil Consumption', 'environmental', 'MT', 'Furnace oil consumption in metric tons'),
  ('Petrol Consumption', 'environmental', 'KL', 'Petrol consumption in kiloliters'),

-- Air Emissions
  ('NOx Emissions', 'environmental', 'MT', 'Nitrogen Oxides emissions'),
  ('SOx Emissions', 'environmental', 'MT', 'Sulfur Oxides emissions'),
  ('Particulate Matter (PM)', 'environmental', 'MT', 'Particulate Matter emissions'),
  ('POP Emissions', 'environmental', 'MT', 'Persistent Organic Pollutants'),
  ('VOC Emissions', 'environmental', 'MT', 'Volatile Organic Compounds'),
  ('HAP Emissions', 'environmental', 'MT', 'Hazardous Air Pollutants'),

-- Water & Wastewater Management
  ('Total Water Withdrawal', 'environmental', 'KL', 'Total water withdrawal in kiloliters'),
  ('Third-party Water Usage', 'environmental', 'KL', 'Third-party water usage'),
  ('Rainwater Harvesting', 'environmental', 'KL', 'Rainwater harvested'),
  ('Total Wastewater Generated', 'environmental', 'KL', 'Total wastewater generated'),
  ('Recycled Wastewater', 'environmental', 'KL', 'Wastewater recycled'),
  ('Water Discharged to Third Parties', 'environmental', 'KL', 'Water discharged to third parties'),

-- Waste Management
  ('Hazardous Waste to Landfill', 'environmental', 'MT', 'Hazardous waste sent to landfill'),
  ('Hazardous Waste Incineration', 'environmental', 'MT', 'Hazardous waste incinerated'),
  ('Hazardous Waste Co-processing', 'environmental', 'MT', 'Hazardous waste co-processed'),
  ('Total Hazardous Waste', 'environmental', 'MT', 'Total hazardous waste generated'),
  ('Plastic Waste', 'environmental', 'MT', 'Plastic waste generated'),
  ('Non-hazardous Waste', 'environmental', 'MT', 'Non-hazardous waste generated'),
  ('Bio-medical Waste', 'environmental', 'MT', 'Bio-medical waste generated'),
  ('E-waste', 'environmental', 'MT', 'Electronic waste generated'),
  ('Waste Oil', 'environmental', 'MT', 'Waste oil generated'),
  ('Total Waste Generated', 'environmental', 'MT', 'Total waste generated'),

-- Fugitive Emissions
  ('R22 Refrigerant Gas', 'environmental', 'kg', 'R22 Refrigerant gas consumed'),
  ('R32 Refrigerant Gas', 'environmental', 'kg', 'R32 Refrigerant gas consumed'),
  ('R410 Refrigerant Gas', 'environmental', 'kg', 'R410 Refrigerant gas consumed'),
  ('R134A Refrigerant Gas', 'environmental', 'kg', 'R134A Refrigerant gas consumed'),
  ('R514A Refrigerant Gas', 'environmental', 'kg', 'R514A Refrigerant gas consumed'),
  ('CO2 Refill Quantity', 'environmental', 'kg', 'CO2 refill quantity'),

-- Social Parameters - Employment & Workforce
  ('Total Number of Employees', 'social', 'Count', 'Total employee count'),
  ('Male Employees', 'social', 'Count', 'Number of male employees'),
  ('Female Employees', 'social', 'Count', 'Number of female employees'),
  ('Number of New Hires', 'social', 'Count', 'New hires during reporting period'),
  ('Male Contract Workers', 'social', 'Count', 'Number of male contract workers'),
  ('Female Contract Workers', 'social', 'Count', 'Number of female contract workers'),
  ('Attrition Rate', 'social', 'Percentage', 'Employee attrition rate'),

-- Employee Benefits
  ('Health Insurance Coverage', 'social', 'Percentage', 'Health insurance coverage percentage'),
  ('Accident Insurance Coverage', 'social', 'Percentage', 'Accident insurance coverage percentage'),
  ('Maternity & Paternity Benefits', 'social', 'Percentage', 'Maternity & paternity benefits coverage'),
  ('Provident Fund Coverage', 'social', 'Percentage', 'PF coverage percentage'),
  ('Gratuity Coverage', 'social', 'Percentage', 'Gratuity coverage percentage'),
  ('ESI Coverage', 'social', 'Percentage', 'ESI coverage percentage'),

-- Wages & Compensation
  ('Median Salary Male Employees', 'social', 'INR/year', 'Median salary for male employees'),
  ('Median Salary Female Employees', 'social', 'INR/year', 'Median salary for female employees'),
  ('Female Wages Percentage', 'social', 'Percentage', 'Female wages as percentage of total wages'),

-- Training & Development
  ('Performance Career Reviews', 'social', 'Percentage', 'Performance and career reviews percentage'),
  ('GMP Training Hours', 'social', 'Man-Hours', 'Good Manufacturing Practices training hours'),
  ('EHS Training Hours', 'social', 'Man-Hours', 'Environment, Health & Safety training hours'),
  ('Other Training Hours', 'social', 'Man-Hours', 'Technical & Behavioral training hours'),

-- Workplace Safety
  ('Reportable Incidents Employees', 'social', 'Count', 'Number of reportable incidents - employees'),
  ('Reportable Incidents Workers', 'social', 'Count', 'Number of reportable incidents - workers'),
  ('Work-related Injuries Employees', 'social', 'Count', 'Work-related injuries - employees'),
  ('Work-related Injuries Workers', 'social', 'Count', 'Work-related injuries - workers'),
  ('Fatalities Employees', 'social', 'Count', 'Number of fatalities - employees'),
  ('Fatalities Workers', 'social', 'Count', 'Number of fatalities - workers'),
  ('Total Man-hours Employees', 'social', 'Hours', 'Total man-hours worked - employees'),
  ('Total Man-hours Workers', 'social', 'Hours', 'Total man-hours worked - workers'),

-- Complaints & Grievances
  ('Workplace Complaints', 'social', 'Count', 'Number of workplace complaints'),
  ('Consumer Complaints', 'social', 'Count', 'Number of consumer complaints'),

-- Governance Parameters - Board Composition & Diversity
  ('Total Board Members', 'governance', 'Count', 'Total number of board members'),
  ('Female Board Members Percentage', 'governance', 'Percentage', 'Percentage of female board members'),
  ('Board Members by Age Group', 'governance', 'Percentage', 'Board members by age group percentage'),

-- Cybersecurity & Data Privacy
  ('Data Privacy Incidents', 'governance', 'Count', 'Number of data privacy incidents'),
  ('Cybersecurity Incidents', 'governance', 'Count', 'Number of cybersecurity incidents'),
  ('Business Ethics Incidents', 'governance', 'Count', 'Business ethics and compliance incidents'),
  ('Legal Fines', 'governance', 'INR', 'Legal fines amount');

-- Add more unit conversions for the new parameters
INSERT INTO public.unit_conversions (from_unit, to_unit, conversion_factor) VALUES
  ('MT', 'kg', 1000),
  ('KL', 'Liters', 1000),
  ('INR', 'USD', 0.012),
  ('Man-Hours', 'Hours', 1),
  ('Count', 'Number', 1);
