import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Save, Loader2, Building } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { Database } from '@/integrations/supabase/types';
import ParameterInput from './ParameterInput';

type Site = Database['public']['Tables']['sites']['Row'];
type Parameter = Database['public']['Tables']['parameters']['Row'];

interface GovernanceFormProps {
  sites: Site[];
  parameters: Parameter[];
}

interface ParameterValue {
  value: string;
  unit: string;
}

export default function GovernanceForm({ sites, parameters }: GovernanceFormProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [submitting, setSubmitting] = useState(false);
  
  const [formData, setFormData] = useState({
    site_id: '',
    reporting_month: '',
    reporting_year: '',
    notes: '',
  });

  const currentYear = new Date().getFullYear();
  const months = [
    { value: '1', label: 'January' },
    { value: '2', label: 'February' },
    { value: '3', label: 'March' },
    { value: '4', label: 'April' },
    { value: '5', label: 'May' },
    { value: '6', label: 'June' },
    { value: '7', label: 'July' },
    { value: '8', label: 'August' },
    { value: '9', label: 'September' },
    { value: '10', label: 'October' },
    { value: '11', label: 'November' },
    { value: '12', label: 'December' },
  ];

  const governanceParameters = parameters.filter(p => p.category === 'governance');
  const [parameterValues, setParameterValues] = useState<Record<string, ParameterValue>>({});

  const handleParameterValueChange = (parameterId: string, value: string, unit: string) => {
    setParameterValues(prev => ({
      ...prev,
      [parameterId]: { value, unit }
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const filledParameters = Object.entries(parameterValues).filter(([_, paramValue]) => paramValue.value.trim() !== '');
    
    if (filledParameters.length === 0) {
      toast({
        title: "Error",
        description: "Please enter at least one parameter value.",
        variant: "destructive",
      });
      return;
    }

    setSubmitting(true);
    try {
      const entries = filledParameters.map(([parameterId, paramValue]) => {
        return {
          user_id: user.id,
          site_id: formData.site_id,
          parameter_id: parameterId,
          value: parseFloat(paramValue.value),
          unit: paramValue.unit,
          reporting_month: parseInt(formData.reporting_month),
          reporting_year: parseInt(formData.reporting_year),
          notes: formData.notes || null,
          status: 'pending' as const,
        };
      });

      const { error } = await supabase.from('parameter_entries').insert(entries);

      if (error) throw error;

      toast({
        title: "Success",
        description: `${entries.length} governance data entries submitted successfully.`,
      });

      // Reset form
      setFormData({
        site_id: '',
        reporting_month: '',
        reporting_year: '',
        notes: '',
      });
      setParameterValues({});
    } catch (error) {
      console.error('Error submitting data:', error);
      toast({
        title: "Error",
        description: "Failed to submit governance data entries.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center text-purple-600">
          <Building className="mr-2 h-5 w-5" />
          Governance Data Entry
        </CardTitle>
        <CardDescription>
          Submit governance parameter data for approval
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <Label htmlFor="site">Site</Label>
              <Select value={formData.site_id} onValueChange={(value) => setFormData(prev => ({ ...prev, site_id: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a site" />
                </SelectTrigger>
                <SelectContent className="bg-white z-50">
                  {sites.map((site) => (
                    <SelectItem key={site.id} value={site.id}>
                      {site.name} - {site.location}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="month">Reporting Month</Label>
              <Select value={formData.reporting_month} onValueChange={(value) => setFormData(prev => ({ ...prev, reporting_month: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Select month" />
                </SelectTrigger>
                <SelectContent className="bg-white z-50">
                  {months.map((month) => (
                    <SelectItem key={month.value} value={month.value}>
                      {month.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="year">Reporting Year</Label>
              <Select value={formData.reporting_year} onValueChange={(value) => setFormData(prev => ({ ...prev, reporting_year: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Select year" />
                </SelectTrigger>
                <SelectContent className="bg-white z-50">
                  {Array.from({ length: 5 }, (_, i) => currentYear - i).map((year) => (
                    <SelectItem key={year} value={year.toString()}>
                      {year}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-purple-600">Governance Parameters</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {governanceParameters.map((param) => (
                <ParameterInput
                  key={param.id}
                  parameter={param}
                  value={parameterValues[param.id]?.value || ''}
                  onValueChange={handleParameterValueChange}
                />
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notes (Optional)</Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
              placeholder="Additional notes about these governance data entries..."
              rows={3}
            />
          </div>

          <Button 
            type="submit" 
            className="w-full bg-purple-600 hover:bg-purple-700"
            disabled={submitting || !formData.site_id || !formData.reporting_month || !formData.reporting_year}
          >
            {submitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Submitting...
              </>
            ) : (
              <>
                <Save className="mr-2 h-4 w-4" />
                Submit Governance Data
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
