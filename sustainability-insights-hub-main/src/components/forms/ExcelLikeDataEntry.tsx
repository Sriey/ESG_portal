import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Save, Loader2, Plus, AlertTriangle, FileText } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { Database } from '@/integrations/supabase/types';
import { useUnitConversion } from '@/hooks/useUnitConversion';

type Site = Database['public']['Tables']['sites']['Row'];
type Parameter = Database['public']['Tables']['parameters']['Row'];

interface ExcelLikeDataEntryProps {
  sites: Site[];
  parameters: Parameter[];
  category: 'environmental' | 'social' | 'governance';
  availableYears: number[];
}

interface ParameterEntry {
  parameterId: string;
  value: string;
  unit: string;
  originalUnit: string; // Keep track of the original unit
}

export default function ExcelLikeDataEntry({ sites, parameters, category, availableYears }: ExcelLikeDataEntryProps) {
  const { user, profile, userSites } = useAuth();
  const { toast } = useToast();
  const { getAvailableUnits, convertValue } = useUnitConversion();
  const [loading, setLoading] = useState(false);
  const [savingDraft, setSavingDraft] = useState(false);
  const [checkingDuplicates, setCheckingDuplicates] = useState(false);
  
  const [formData, setFormData] = useState({
    site_id: '',
    reporting_month: new Date().getMonth() + 1,
    reporting_year: new Date().getFullYear(),
    notes: '',
  });

  const categoryParameters = parameters.filter(p => p.category === category);
  const [parameterEntries, setParameterEntries] = useState<Record<string, ParameterEntry>>({});
  const [parameterFactors, setParameterFactors] = useState<Record<string, number>>({});

  // Fetch year-wise factors when year changes
  useEffect(() => {
    const fetchYearFactors = async () => {
      try {
        const { data, error } = await supabase
          .from('parameter_factors')
          .select('parameter_id, factor')
          .eq('year', formData.reporting_year);
        
        if (error) throw error;
        
        const factorsMap: Record<string, number> = {};
        data?.forEach(pf => {
          factorsMap[pf.parameter_id] = pf.factor;
        });
        setParameterFactors(factorsMap);
      } catch (error) {
        console.error('Error fetching parameter factors:', error);
        // Fallback to parameter default factors
        const defaultFactors: Record<string, number> = {};
        parameters.forEach(param => {
          if (param.factor) {
            defaultFactors[param.id] = Number(param.factor);
          }
        });
        setParameterFactors(defaultFactors);
      }
    };

    fetchYearFactors();
  }, [formData.reporting_year, parameters]);

  // Load existing draft data when site/month/year changes
  useEffect(() => {
    const loadDraftData = async () => {
      if (!formData.site_id || !user) return;
      
      try {
        const { data, error } = await supabase
          .from('parameter_entries')
          .select('*')
          .eq('site_id', formData.site_id)
          .eq('reporting_month', formData.reporting_month)
          .eq('reporting_year', formData.reporting_year)
          .eq('user_id', user.id)
          .eq('status', 'draft');
        
        if (error) throw error;
        
        if (data && data.length > 0) {
          const draftEntries: Record<string, ParameterEntry> = {};
          data.forEach(entry => {
            const parameter = parameters.find(p => p.id === entry.parameter_id);
            if (parameter) {
              draftEntries[entry.parameter_id] = {
                parameterId: entry.parameter_id,
                value: entry.value.toString(),
                unit: entry.unit,
                originalUnit: entry.unit,
              };
            }
          });
          setParameterEntries(draftEntries);
          setFormData(prev => ({ ...prev, notes: data[0].notes || '' }));
        } else {
          setParameterEntries({});
        }
      } catch (error) {
        console.error('Error loading draft data:', error);
      }
    };

    loadDraftData();
  }, [formData.site_id, formData.reporting_month, formData.reporting_year, user, parameters]);

  // Group parameters by subcategory
  const groupedParameters = categoryParameters.reduce((acc, param) => {
    const subcategory = param.subcategory || 'Other';
    if (!acc[subcategory]) acc[subcategory] = [];
    acc[subcategory].push(param);
    return acc;
  }, {} as Record<string, Parameter[]>);

  const handleParameterChange = (parameterId: string, field: 'value' | 'unit', value: string) => {
    setParameterEntries(prev => {
      const parameter = parameters.find(p => p.id === parameterId);
      if (!parameter) return prev;

      const currentEntry = prev[parameterId];
      const currentUnit = currentEntry?.unit || parameter.unit;
      const originalUnit = currentEntry?.originalUnit || parameter.unit;

      if (field === 'value') {
        return {
          ...prev,
          [parameterId]: {
            parameterId,
            value,
            unit: currentUnit,
            originalUnit,
          }
        };
      } else if (field === 'unit') {
        // Convert the current value to the new unit
        let convertedValue = currentEntry?.value || '';
        if (currentEntry?.value && !isNaN(parseFloat(currentEntry.value))) {
          const numericValue = parseFloat(currentEntry.value);
          const converted = convertValue(numericValue, currentUnit, value);
          convertedValue = converted.toString();
        }

        return {
          ...prev,
          [parameterId]: {
            parameterId,
            value: convertedValue,
            unit: value,
            originalUnit,
          }
        };
      }

      return prev;
    });
  };

  const checkForDuplicateEntries = async (entries: any[]) => {
    if (!entries.length) return [];

    setCheckingDuplicates(true);
    const duplicates = [];

    try {
      for (const entry of entries) {
        const { data: existingEntry } = await supabase
          .from('parameter_entries')
          .select('id, parameter_id')
          .eq('parameter_id', entry.parameter_id)
          .eq('site_id', entry.site_id)
          .eq('reporting_month', entry.reporting_month)
          .eq('reporting_year', entry.reporting_year)
          .maybeSingle();

        if (existingEntry) {
          const parameter = parameters.find(p => p.id === entry.parameter_id);
          duplicates.push({
            parameterName: parameter?.name || 'Unknown Parameter',
            parameterId: entry.parameter_id
          });
        }
      }
    } catch (error) {
      console.error('Error checking for duplicates:', error);
    } finally {
      setCheckingDuplicates(false);
    }

    return duplicates;
  };

  const handleSaveAsDraft = async () => {
    if (!user) return;

    const filledEntries = Object.values(parameterEntries).filter(entry => entry.value.trim() !== '');
    
    if (filledEntries.length === 0) {
      toast({
        title: "Error",
        description: "Please enter at least one parameter value to save as draft.",
        variant: "destructive",
      });
      return;
    }

    // Convert all values back to their original units before saving
    const entries = filledEntries.map(entry => {
      const parameter = parameters.find(p => p.id === entry.parameterId);
      let submissionValue = parseFloat(entry.value);
      
      // Convert back to original unit if different
      if (entry.unit !== entry.originalUnit) {
        submissionValue = convertValue(submissionValue, entry.unit, entry.originalUnit);
      }

      return {
        user_id: user.id,
        site_id: formData.site_id,
        parameter_id: entry.parameterId,
        value: submissionValue,
        unit: entry.originalUnit, // Always save in original unit
        reporting_month: formData.reporting_month,
        reporting_year: formData.reporting_year,
        notes: formData.notes || null,
        status: 'draft' as const,
      };
    });

    setSavingDraft(true);
    try {
      // First, delete any existing draft entries for this combination
      await supabase
        .from('parameter_entries')
        .delete()
        .eq('site_id', formData.site_id)
        .eq('reporting_month', formData.reporting_month)
        .eq('reporting_year', formData.reporting_year)
        .eq('user_id', user.id)
        .eq('status', 'draft');

      const { error } = await supabase.from('parameter_entries').insert(entries);

      if (error) {
        // Check if it's a unique constraint violation
        if (error.code === '23505' && error.message.includes('unique_parameter_site_month_year')) {
          toast({
            title: "Duplicate Entry",
            description: "One or more parameters already have entries for this month and year.",
            variant: "destructive",
          });
        } else {
          throw error;
        }
        return;
      }

      toast({
        title: "Draft Saved",
        description: `${entries.length} ${category} data entries saved as draft.`,
      });

      // Reset form
      setFormData({
        site_id: '',
        reporting_month: new Date().getMonth() + 1,
        reporting_year: new Date().getFullYear(),
        notes: '',
      });
      setParameterEntries({});
    } catch (error) {
      console.error('Error saving draft:', error);
      toast({
        title: "Error",
        description: `Failed to save ${category} data entries as draft.`,
        variant: "destructive",
      });
    } finally {
      setSavingDraft(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const filledEntries = Object.values(parameterEntries).filter(entry => entry.value.trim() !== '');
    
    if (filledEntries.length === 0) {
      toast({
        title: "Error",
        description: "Please enter at least one parameter value.",
        variant: "destructive",
      });
      return;
    }

    // Convert all values back to their original units before submission
    const entries = filledEntries.map(entry => {
      const parameter = parameters.find(p => p.id === entry.parameterId);
      let submissionValue = parseFloat(entry.value);
      
      // Convert back to original unit if different
      if (entry.unit !== entry.originalUnit) {
        submissionValue = convertValue(submissionValue, entry.unit, entry.originalUnit);
      }

      return {
        user_id: user.id,
        site_id: formData.site_id,
        parameter_id: entry.parameterId,
        value: submissionValue,
        unit: entry.originalUnit, // Always submit in original unit
        reporting_month: formData.reporting_month,
        reporting_year: formData.reporting_year,
        notes: formData.notes || null,
        status: 'pending' as const,
      };
    });

    // Check for duplicate entries
    const duplicates = await checkForDuplicateEntries(entries);
    
    if (duplicates.length > 0) {
      const duplicateNames = duplicates.map(d => d.parameterName).join(', ');
      toast({
        title: "Duplicate Entries Detected",
        description: `The following parameters already have entries for ${new Date(formData.reporting_year, formData.reporting_month - 1).toLocaleString('default', { month: 'long', year: 'numeric' })}: ${duplicateNames}`,
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.from('parameter_entries').insert(entries);

      if (error) {
        // Check if it's a unique constraint violation
        if (error.code === '23505' && error.message.includes('unique_parameter_site_month_year')) {
          toast({
            title: "Duplicate Entry",
            description: "One or more parameters already have entries for this month and year.",
            variant: "destructive",
          });
        } else {
          throw error;
        }
        return;
      }

      toast({
        title: "Success",
        description: `${entries.length} ${category} data entries submitted successfully.`,
      });

      // Reset form
      setFormData({
        site_id: '',
        reporting_month: new Date().getMonth() + 1,
        reporting_year: new Date().getFullYear(),
        notes: '',
      });
      setParameterEntries({});
    } catch (error) {
      console.error('Error submitting data:', error);
      toast({
        title: "Error",
        description: `Failed to submit ${category} data entries.`,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const getCategoryColor = (cat: string) => {
    switch (cat) {
      case 'environmental': return 'text-green-600';
      case 'social': return 'text-blue-600';
      case 'governance': return 'text-purple-600';
      default: return 'text-gray-600';
    }
  };

  // Filter sites based on user permissions
  const availableSites = profile?.role === 'admin' ? sites : userSites;

  return (
    <Card>
      <CardHeader>
        <CardTitle className={`flex items-center ${getCategoryColor(category)}`}>
          <Plus className="mr-2 h-5 w-5" />
          {category.charAt(0).toUpperCase() + category.slice(1)} Data Entry
        </CardTitle>
        <CardDescription>
         Data entry for {category} 
        </CardDescription>
        {checkingDuplicates && (
          <div className="flex items-center text-amber-600 text-sm">
            <AlertTriangle className="mr-2 h-4 w-4" />
            Checking for existing entries...
          </div>
        )}
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Form Fields */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4 bg-gray-50 rounded-lg">
            <div className="space-y-2">
              <Label htmlFor="site">Site</Label>
              <Select value={formData.site_id} onValueChange={(value) => setFormData(prev => ({ ...prev, site_id: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Select site" />
                </SelectTrigger>
                <SelectContent>
                   {availableSites.map((site) => (
                     <SelectItem key={site.id} value={site.id}>
                       <div className="flex flex-col">
                         <span className="font-medium">{site.name}</span>
                         {site.location && (
                           <span className="text-xs text-gray-500">{site.location}</span>
                         )}
                       </div>
                     </SelectItem>
                   ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Month</Label>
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

            <div className="space-y-2">
              <Label>Year</Label>
              <Select 
                value={formData.reporting_year.toString()} 
                onValueChange={(value) => setFormData(prev => ({ ...prev, reporting_year: parseInt(value) }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {availableYears.map((year) => (
                    <SelectItem key={year} value={year.toString()}>
                      {year}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea
                id="notes"
                value={formData.notes}
                onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                placeholder="Optional notes..."
                rows={2}
              />
            </div>
          </div>

          {/* Excel-like Parameter Entry */}
          <div className="space-y-6">
            {Object.entries(groupedParameters).map(([subcategory, params]) => (
              <div key={subcategory} className="space-y-3">
                <div className="flex items-center space-x-2">
                  <h3 className="text-lg font-semibold text-gray-800">{subcategory}</h3>
                  <Badge variant="outline">{params.length} parameters</Badge>
                </div>
                
                {/* Excel-like table */}
                <div className="border rounded-lg overflow-hidden">
                  <div className={`bg-gray-100 grid ${category === 'environmental' ? 'grid-cols-4' : 'grid-cols-3'} gap-px p-2 font-semibold text-sm`}>
                    <div className="bg-white p-2">Parameter</div>
                    <div className="bg-white p-2">Value</div>
                    <div className="bg-white p-2">Unit</div>
                    {category === 'environmental' && <div className="bg-white p-2">CO2 Factor</div>}
                  </div>
                  
                  {params.map((param) => {
                    const availableUnits = getAvailableUnits(param.unit);
                    const currentEntry = parameterEntries[param.id];
                    const selectedUnit = currentEntry?.unit || param.unit;
                    
                    return (
                      <div key={param.id} className={`grid ${category === 'environmental' ? 'grid-cols-4' : 'grid-cols-3'} gap-px border-t`}>
                        <div className="bg-white p-2 text-sm font-medium">
                          {param.name}
                          {param.description && (
                            <div className="text-xs text-gray-500 mt-1">{param.description}</div>
                          )}
                        </div>
                        <div className="bg-white p-1">
                          <Input
                            type="number"
                            step="0.01"
                            value={currentEntry?.value || ''}
                            onChange={(e) => handleParameterChange(param.id, 'value', e.target.value)}
                            placeholder="0.00"
                            className="border-0 shadow-none focus:ring-1 focus:ring-blue-500"
                          />
                        </div>
                        <div className="bg-white p-1">
                          <Select
                            value={selectedUnit}
                            onValueChange={(value) => handleParameterChange(param.id, 'unit', value)}
                          >
                            <SelectTrigger className="border-0 shadow-none focus:ring-1 focus:ring-blue-500">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {availableUnits.map((unit) => (
                                <SelectItem key={unit} value={unit}>
                                  {unit}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                         {category === 'environmental' && (
                           <div className="bg-white p-2 text-sm text-gray-600">
                             {(() => {
                               // Get year-specific factor or fallback to parameter default
                               let baseFactor = parameterFactors[param.id] ?? (param.factor ? Number(param.factor) : 0);
                               let adjustedFactor = baseFactor;
                               
                               if (selectedUnit !== param.unit && baseFactor > 0) {
                                 // Factor needs to be adjusted inversely to the unit conversion
                                 // If 1 original unit = X new units, then factor per new unit = factor / X
                                 const conversionRatio = convertValue(1, param.unit, selectedUnit);
                                 adjustedFactor = baseFactor / conversionRatio;
                               }
                               
                               return baseFactor > 0 
                                 ? `Factor: ${adjustedFactor.toFixed(4)} kg CO2/${selectedUnit} (${formData.reporting_year})`
                                 : `No factor available for ${formData.reporting_year}`;
                             })()}
                             {parameterFactors[param.id] && currentEntry?.value && !isNaN(parseFloat(currentEntry.value)) && (
                               <div className="text-green-600 font-medium">
                                 {(() => {
                                   // Calculate CO2 directly with current values
                                   const currentValue = parseFloat(currentEntry.value);
                                   let baseFactor = parameterFactors[param.id];
                                   let adjustedFactor = baseFactor;
                                   
                                   if (selectedUnit !== param.unit) {
                                     const conversionRatio = convertValue(1, param.unit, selectedUnit);
                                     adjustedFactor = baseFactor / conversionRatio;
                                   }
                                   return (currentValue * adjustedFactor).toFixed(2);
                                 })()} kg CO2
                               </div>
                             )}
                           </div>
                         )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="flex gap-4">
            <Button 
              type="button"
              onClick={handleSaveAsDraft}
              disabled={savingDraft || checkingDuplicates || !formData.site_id}
              variant="outline"
              className="flex-1"
            >
              {savingDraft ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving Draft...
                </>
              ) : (
                <>
                  <FileText className="mr-2 h-4 w-4" />
                  Save as Draft
                </>
              )}
            </Button>

            <Button 
              type="submit" 
              disabled={loading || checkingDuplicates || !formData.site_id}
              className={`flex-1 ${getCategoryColor(category).replace('text-', 'bg-').replace('-600', '-600 hover:bg-')}${getCategoryColor(category).includes('green') ? 'green' : getCategoryColor(category).includes('blue') ? 'blue' : 'purple'}-700`}
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Submitting...
                </>
              ) : checkingDuplicates ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Checking for duplicates...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Submit {category.charAt(0).toUpperCase() + category.slice(1)} Data
                </>
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
