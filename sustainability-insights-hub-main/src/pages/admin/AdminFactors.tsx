import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Loader2, Plus, Edit2, Save, X, Calculator } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Database } from '@/integrations/supabase/types';

type Parameter = Database['public']['Tables']['parameters']['Row'];
type ParameterFactor = Database['public']['Tables']['parameter_factors']['Row'] & {
  parameter: Parameter;
};

export default function AdminFactors() {
  const { toast } = useToast();
  const [parameters, setParameters] = useState<Parameter[]>([]);
  const [parameterFactors, setParameterFactors] = useState<ParameterFactor[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingFactor, setEditingFactor] = useState<string | null>(null);
  
  const [newFactor, setNewFactor] = useState({
    parameter_id: '',
    year: new Date().getFullYear(),
    factor: '',
  });

  // Generate years from 2020 to 5 years in the future
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: currentYear - 2015 }, (_, i) => 2020 + i)
    .concat(Array.from({ length: 5 }, (_, i) => currentYear + 1 + i));

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [parametersResponse, factorsResponse] = await Promise.all([
        supabase.from('parameters').select('*').eq('is_active', true).order('name'),
        supabase
          .from('parameter_factors')
          .select(`
            *,
            parameter:parameters(*)
          `)
          .order('year', { ascending: false })
      ]);

      if (parametersResponse.data) setParameters(parametersResponse.data);
      if (factorsResponse.data) setParameterFactors(factorsResponse.data);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast({
        title: "Error",
        description: "Failed to load parameters and factors.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAddFactor = async () => {
    if (!newFactor.parameter_id || !newFactor.factor) {
      toast({
        title: "Error",
        description: "Please select a parameter and enter a factor value.",
        variant: "destructive",
      });
      return;
    }

    setSaving(true);
    try {
      const { error } = await supabase
        .from('parameter_factors')
        .insert({
          parameter_id: newFactor.parameter_id,
          year: newFactor.year,
          factor: parseFloat(newFactor.factor),
        });

      if (error) {
        if (error.code === '23505') {
          toast({
            title: "Duplicate Factor",
            description: "A factor for this parameter and year already exists.",
            variant: "destructive",
          });
        } else {
          throw error;
        }
        return;
      }

      toast({
        title: "Success",
        description: "Parameter factor added successfully.",
      });

      setNewFactor({
        parameter_id: '',
        year: new Date().getFullYear(),
        factor: '',
      });

      fetchData();
    } catch (error) {
      console.error('Error adding factor:', error);
      toast({
        title: "Error",
        description: "Failed to add parameter factor.",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateFactor = async (factorId: string, newValue: string) => {
    if (!newValue) return;

    setSaving(true);
    try {
      const { error } = await supabase
        .from('parameter_factors')
        .update({ factor: parseFloat(newValue) })
        .eq('id', factorId);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Parameter factor updated successfully.",
      });

      setEditingFactor(null);
      fetchData();
    } catch (error) {
      console.error('Error updating factor:', error);
      toast({
        title: "Error",
        description: "Failed to update parameter factor.",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'environmental': return 'bg-green-100 text-green-800';
      case 'social': return 'bg-blue-100 text-blue-800';
      case 'governance': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="h-8 w-8 animate-spin text-green-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Parameter Factors Management</h1>
          <p className="text-gray-600">Manage year-wise factors for ESG parameters</p>
        </div>
        <Badge className="bg-green-100 text-green-800">
          {parameterFactors.length} Total Factors
        </Badge>
      </div>

      {/* Add New Factor */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Plus className="mr-2 h-5 w-5" />
            Add New Parameter Factor
          </CardTitle>
          <CardDescription>
            Set conversion factors for parameters by year
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label>Parameter</Label>
              <Select 
                value={newFactor.parameter_id} 
                onValueChange={(value) => setNewFactor(prev => ({ ...prev, parameter_id: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select parameter" />
                </SelectTrigger>
                <SelectContent>
                  {parameters.map((param) => (
                    <SelectItem key={param.id} value={param.id}>
                      <div className="flex items-center space-x-2">
                        <Badge className={getCategoryColor(param.category)}>
                          {param.category.charAt(0).toUpperCase()}
                        </Badge>
                        <span>{param.name}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Year</Label>
              <Select 
                value={newFactor.year.toString()} 
                onValueChange={(value) => setNewFactor(prev => ({ ...prev, year: parseInt(value) }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {years.map((year) => (
                    <SelectItem key={year} value={year.toString()}>
                      {year}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Conversion Factor</Label>
              <Input
                type="number"
                step="0.00001"
                value={newFactor.factor}
                onChange={(e) => setNewFactor(prev => ({ ...prev, factor: e.target.value }))}
                placeholder="e.g., 0.42"
              />
            </div>

            <div className="space-y-2">
              <Label>&nbsp;</Label>
              <Button 
                onClick={handleAddFactor}
                disabled={saving}
                className="w-full"
              >
                {saving ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Adding...
                  </>
                ) : (
                  <>
                    <Plus className="mr-2 h-4 w-4" />
                    Add Factor
                  </>
                )}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Existing Factors Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Calculator className="mr-2 h-5 w-5" />
            Existing Parameter Factors
          </CardTitle>
          <CardDescription>
            View and edit conversion factors for all parameters
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Parameter</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Unit</TableHead>
                  <TableHead>Year</TableHead>
                  <TableHead>Conversion Factor</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {parameterFactors.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-gray-500">
                      No parameter factors found. Add some factors to get started.
                    </TableCell>
                  </TableRow>
                ) : (
                  parameterFactors.map((factor) => (
                    <TableRow key={factor.id}>
                      <TableCell className="font-medium">
                        {factor.parameter.name}
                      </TableCell>
                      <TableCell>
                        <Badge className={getCategoryColor(factor.parameter.category)}>
                          {factor.parameter.category}
                        </Badge>
                      </TableCell>
                      <TableCell>{factor.parameter.unit}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{factor.year}</Badge>
                      </TableCell>
                      <TableCell>
                        {editingFactor === factor.id ? (
                          <Input
                            type="number"
                            step="0.00001"
                            defaultValue={factor.factor.toString()}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                handleUpdateFactor(factor.id, (e.target as HTMLInputElement).value);
                              } else if (e.key === 'Escape') {
                                setEditingFactor(null);
                              }
                            }}
                            onBlur={(e) => {
                              if (e.target.value !== factor.factor.toString()) {
                                handleUpdateFactor(factor.id, e.target.value);
                              } else {
                                setEditingFactor(null);
                              }
                            }}
                            className="w-32"
                            autoFocus
                          />
                        ) : (
                          <span className="font-mono">{factor.factor}</span>
                        )}
                      </TableCell>
                      <TableCell>
                        {editingFactor === factor.id ? (
                          <div className="flex space-x-2">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => setEditingFactor(null)}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        ) : (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setEditingFactor(factor.id)}
                          >
                            <Edit2 className="h-4 w-4" />
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
