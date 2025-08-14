
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface UnitConversion {
  id: string;
  from_unit: string;
  to_unit: string;
  conversion_factor: number;
}

export const useUnitConversion = () => {
  const [conversions, setConversions] = useState<UnitConversion[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchConversions();
  }, []);

  const fetchConversions = async () => {
    try {
      const { data, error } = await supabase
        .from('unit_conversions')
        .select('*');
      
      if (error) throw error;
      if (data) setConversions(data);
    } catch (error) {
      console.error('Error fetching unit conversions:', error);
    } finally {
      setLoading(false);
    }
  };

  const getAvailableUnits = (baseUnit: string): string[] => {
    const units = new Set([baseUnit]);
    
    conversions.forEach(conversion => {
      if (conversion.from_unit === baseUnit) {
        units.add(conversion.to_unit);
      }
      if (conversion.to_unit === baseUnit) {
        units.add(conversion.from_unit);
      }
    });
    
    return Array.from(units);
  };

  const convertValue = (value: number, fromUnit: string, toUnit: string): number => {
    if (fromUnit === toUnit) return value;
    
    // Direct conversion
    const directConversion = conversions.find(
      c => c.from_unit === fromUnit && c.to_unit === toUnit
    );
    if (directConversion) {
      return value * directConversion.conversion_factor;
    }
    
    // Reverse conversion
    const reverseConversion = conversions.find(
      c => c.from_unit === toUnit && c.to_unit === fromUnit
    );
    if (reverseConversion) {
      return value / reverseConversion.conversion_factor;
    }
    
    return value; // No conversion found
  };

  return {
    conversions,
    loading,
    getAvailableUnits,
    convertValue
  };
};
