
import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useUnitConversion } from '@/hooks/useUnitConversion';
import { Database } from '@/integrations/supabase/types';

type Parameter = Database['public']['Tables']['parameters']['Row'];

interface ParameterInputProps {
  parameter: Parameter;
  value: string;
  onValueChange: (parameterId: string, value: string, unit: string) => void;
}

export default function ParameterInput({ parameter, value, onValueChange }: ParameterInputProps) {
  const [selectedUnit, setSelectedUnit] = useState(parameter.unit);
  const { getAvailableUnits, convertValue } = useUnitConversion();
  
  const availableUnits = getAvailableUnits(parameter.unit);
  
  const handleValueChange = (newValue: string) => {
    onValueChange(parameter.id, newValue, selectedUnit);
  };
  
  const handleUnitChange = (newUnit: string) => {
    setSelectedUnit(newUnit);
    if (value && !isNaN(parseFloat(value))) {
      // Convert existing value to new unit
      const convertedValue = convertValue(parseFloat(value), selectedUnit, newUnit);
      onValueChange(parameter.id, convertedValue.toString(), newUnit);
    } else {
      onValueChange(parameter.id, value, newUnit);
    }
  };

  const displayValue = value;

  return (
    <div className="space-y-2 p-4 border rounded-lg">
      <Label htmlFor={parameter.id} className="font-medium">
        {parameter.name}
      </Label>
      <p className="text-sm text-gray-600">{parameter.description}</p>
      <div className="flex items-center space-x-2">
        <Input
          id={parameter.id}
          type="number"
          step="0.01"
          value={displayValue}
          onChange={(e) => handleValueChange(e.target.value)}
          placeholder="Enter value"
          className="flex-1"
        />
        <Select value={selectedUnit} onValueChange={handleUnitChange}>
          <SelectTrigger className="w-32">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="bg-white z-50">
            {availableUnits.map((unit) => (
              <SelectItem key={unit} value={unit}>
                {unit}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      {selectedUnit !== parameter.unit && (
        <p className="text-xs text-gray-500">
          Base unit: {parameter.unit}
        </p>
      )}
    </div>
  );
}
