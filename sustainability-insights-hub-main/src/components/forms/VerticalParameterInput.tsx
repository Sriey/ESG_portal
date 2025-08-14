
import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Calendar, MapPin, Plus } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { Database } from '@/integrations/supabase/types';

type Site = Database['public']['Tables']['sites']['Row'];
type Parameter = Database['public']['Tables']['parameters']['Row'];

interface VerticalParameterInputProps {
  sites: Site[];
  parameters: Parameter[];
  category: 'environmental' | 'social' | 'governance';
}

export default function VerticalParameterInput({ sites, parameters, category }: VerticalParameterInputProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    site_id: '',
    parameter_id: '',
    value: '',
    reporting_month: new Date().getMonth() + 1,
    reporting_year: new Date().getFullYear(),
    notes: '',
  });

  const categoryParameters = parameters.filter(p => p.category === category);
  const selectedParameter = parameters.find(p => p.id === formData.parameter_id);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !selectedParameter) return;

    setLoading(true);
    try {
      const { error } = await supabase
        .from('parameter_entries')
        .insert({
          user_id: user.id,
          site_id: formData.site_id,
          parameter_id: formData.parameter_id,
          value: parseFloat(formData.value),
          unit: selectedParameter.unit,
          reporting_month: formData.reporting_month,
          reporting_year: formData.reporting_year,
          notes: formData.notes || null,
          status: 'pending',
        });

      if (error) throw error;

      toast({
        title: "Success",
        description: "Data entry submitted for approval.",
      });

      // Reset form
      setFormData({
        site_id: '',
        parameter_id: '',
        value: '',
        reporting_month: new Date().getMonth() + 1,
        reporting_year: new Date().getFullYear(),
        notes: '',
      });
    } catch (error) {
      console.error('Error submitting data:', error);
      toast({
        title: "Error",
        description: "Failed to submit data entry.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const getCategoryInfo = (cat: string) => {
    switch (cat) {
      case 'environmental':
        return { title: 'Environmental Data', color: 'bg-green-100 text-green-800', icon: '🌱' };
      case 'social':
        return { title: 'Social Data', color: 'bg-blue-100 text-blue-800', icon: '👥' };
      case 'governance':
        return { title: 'Governance Data', color: 'bg-purple-100 text-purple-800', icon: '🏛️' };
      default:
        return { title: 'Data', color: 'bg-gray-100 text-gray-800', icon: '📊' };
    }
  };

  const categoryInfo = getCategoryInfo(category);

  return (
    <Card className="max-w-md mx-auto">
      <CardHeader className="text-center">
        <div className="text-4xl mb-2">{categoryInfo.icon}</div>
        <CardTitle className="text-xl">{categoryInfo.title}</CardTitle>
        <CardDescription>
          Submit {category} parameter data for review
        </CardDescription>
        <Badge className={categoryInfo.color}>
          {categoryParameters.length} Parameters Available
        </Badge>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Site Selection */}
          <div className="space-y-2">
            <Label className="flex items-center text-sm font-medium">
              <MapPin className="mr-2 h-4 w-4" />
              Site Location
            </Label>
            <Select 
              value={formData.site_id} 
              onValueChange={(value) => setFormData(prev => ({ ...prev, site_id: value }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select a site" />
              </SelectTrigger>
              <SelectContent>
                {sites.map((site) => (
                  <SelectItem key={site.id} value={site.id}>
                    <div>
                      <div className="font-medium">{site.name}</div>
                      <div className="text-sm text-gray-500">{site.location}</div>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Parameter Selection */}
          <div className="space-y-2">
            <Label className="text-sm font-medium">Parameter</Label>
            <Select 
              value={formData.parameter_id} 
              onValueChange={(value) => setFormData(prev => ({ ...prev, parameter_id: value }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select parameter" />
              </SelectTrigger>
              <SelectContent>
                {categoryParameters.map((param) => (
                  <SelectItem key={param.id} value={param.id}>
                    <div>
                      <div className="font-medium">{param.name}</div>
                      <div className="text-sm text-gray-500">Unit: {param.unit}</div>
                      {param.factor && (
                        <div className="text-xs text-gray-400">CO2 Factor: {Number(param.factor).toFixed(4)}</div>
                      )}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Value Input */}
          <div className="space-y-2">
            <Label className="text-sm font-medium">
              Value {selectedParameter && `(${selectedParameter.unit})`}
            </Label>
            <Input
              type="number"
              step="0.01"
              value={formData.value}
              onChange={(e) => setFormData(prev => ({ ...prev, value: e.target.value }))}
              placeholder="Enter value"
              className="text-lg"
            />
            {selectedParameter?.factor && formData.value && (
              <div className="text-sm text-gray-600 bg-gray-50 p-2 rounded">
                Estimated CO2 Emissions: {(parseFloat(formData.value) * Number(selectedParameter.factor)).toFixed(2)} kg CO2
              </div>
            )}
          </div>

          {/* Reporting Period */}
          <div className="space-y-2">
            <Label className="flex items-center text-sm font-medium">
              <Calendar className="mr-2 h-4 w-4" />
              Reporting Period
            </Label>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs">Month</Label>
                <Select 
                  value={formData.reporting_month.toString()} 
                  onValueChange={(value) => setFormData(prev => ({ ...prev, reporting_month: parseInt(value) }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Array.from({ length: 12 }, (_, i) => (
                      <SelectItem key={i + 1} value={(i + 1).toString()}>
                        {new Date(2024, i).toLocaleString('default', { month: 'long' })}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs">Year</Label>
                <Select 
                  value={formData.reporting_year.toString()} 
                  onValueChange={(value) => setFormData(prev => ({ ...prev, reporting_year: parseInt(value) }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Array.from({ length: 5 }, (_, i) => (
                      <SelectItem key={2024 - i} value={(2024 - i).toString()}>
                        {2024 - i}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label className="text-sm font-medium">Notes (Optional)</Label>
            <Textarea
              value={formData.notes}
              onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
              placeholder="Additional notes or context..."
              rows={3}
            />
          </div>

          {/* Submit Button */}
          <Button
            type="submit"
            disabled={loading || !formData.site_id || !formData.parameter_id || !formData.value}
            className="w-full bg-green-600 hover:bg-green-700"
          >
            <Plus className="mr-2 h-4 w-4" />
            {loading ? 'Submitting...' : 'Submit for Approval'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
