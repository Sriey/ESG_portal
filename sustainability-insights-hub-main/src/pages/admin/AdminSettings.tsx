import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Settings, Database, Shield, Bell, Save, Plus, Edit, Trash2, Moon, Sun } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { Database as DatabaseType } from '@/integrations/supabase/types';

type Parameter = DatabaseType['public']['Tables']['parameters']['Row'];

export default function AdminSettings() {
  const { profile } = useAuth();
  const { toast } = useToast();
  const [parameters, setParameters] = useState<Parameter[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingParameter, setEditingParameter] = useState<Parameter | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  
  // Predefined subcategories for each category
  const subcategoryOptions = {
    environmental: [
      'Energy Consumption',
      'Fuel Emissions', 
      'Air Emissions',
      'Water & Wastewater Management',
      'Waste Management',
      'Fugitive Emissions'
    ],
    social: [
      'Employment & Workforce',
      'Employee Benefits',
      'Wages & Compensation',
      'Training & Development',
      'Workplace Safety',
      'Complaints & Grievances'
    ],
    governance: [
      'Board Composition & Diversity',
      'Cybersecurity & Data Privacy',
      'Business Ethics & Compliance'
    ]
  };

  const [formData, setFormData] = useState({
    name: '',
    category: 'environmental' as 'environmental' | 'social' | 'governance',
    subcategory: '',
    unit: '',
    description: '',
    factor: 1.0,
    is_active: true,
  });

  useEffect(() => {
    if (profile?.role === 'admin') {
      fetchParameters();
    }
    // Check for saved dark mode preference
    const savedDarkMode = localStorage.getItem('darkMode') === 'true';
    setDarkMode(savedDarkMode);
    if (savedDarkMode) {
      document.documentElement.classList.add('dark');
    }
  }, [profile]);

  const toggleDarkMode = () => {
    const newDarkMode = !darkMode;
    setDarkMode(newDarkMode);
    localStorage.setItem('darkMode', newDarkMode.toString());
    
    if (newDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const fetchParameters = async () => {
    try {
      const { data, error } = await supabase
        .from('parameters')
        .select('*')
        .order('category, subcategory, name');

      if (error) throw error;
      setParameters(data || []);
    } catch (error) {
      console.error('Error fetching parameters:', error);
      toast({
        title: "Error",
        description: "Failed to load parameters.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSaveParameter = async () => {
    try {
      // Set factor to null for social and governance categories
      const finalFormData = {
        ...formData,
        factor: formData.category === 'environmental' ? formData.factor : null
      };

      if (editingParameter) {
        const { error } = await supabase
          .from('parameters')
          .update(finalFormData)
          .eq('id', editingParameter.id);

        if (error) throw error;
        toast({ title: "Success", description: "Parameter updated successfully." });
      } else {
        const { error } = await supabase
          .from('parameters')
          .insert(finalFormData);

        if (error) throw error;
        toast({ title: "Success", description: "Parameter created successfully." });
      }

      setEditingParameter(null);
      setIsCreating(false);
      setFormData({ 
        name: '', 
        category: 'environmental', 
        subcategory: '',
        unit: '', 
        description: '', 
        factor: 1.0, 
        is_active: true 
      });
      await fetchParameters();
    } catch (error) {
      console.error('Error saving parameter:', error);
      toast({
        title: "Error",
        description: "Failed to save parameter.",
        variant: "destructive",
      });
    }
  };

  const handleEditParameter = (parameter: Parameter) => {
    setEditingParameter(parameter);
    setFormData({
      name: parameter.name,
      category: parameter.category,
      subcategory: parameter.subcategory || '',
      unit: parameter.unit,
      description: parameter.description || '',
      factor: Number(parameter.factor) || (parameter.category === 'environmental' ? 1.0 : 0),
      is_active: parameter.is_active,
    });
    setIsCreating(false);
  };

  const handleCreateParameter = () => {
    setIsCreating(true);
    setEditingParameter(null);
    setFormData({ 
      name: '', 
      category: 'environmental', 
      subcategory: '',
      unit: '', 
      description: '', 
      factor: 1.0, 
      is_active: true 
    });
  };

  const handleDeleteParameter = async (parameterId: string) => {
    if (!confirm('Are you sure you want to delete this parameter? This will also delete all related data entries. This action cannot be undone.')) return;

    try {
      // First delete all parameter entries that reference this parameter
      const { error: entriesError } = await supabase
        .from('parameter_entries')
        .delete()
        .eq('parameter_id', parameterId);

      if (entriesError) throw entriesError;

      // Then delete the parameter
      const { error: paramError } = await supabase
        .from('parameters')
        .delete()
        .eq('id', parameterId);

      if (paramError) throw paramError;

      toast({ title: "Success", description: "Parameter and all related data entries deleted successfully." });
      await fetchParameters();
    } catch (error) {
      console.error('Error deleting parameter:', error);
      toast({
        title: "Error",
        description: "Failed to delete parameter.",
        variant: "destructive",
      });
    }
  };

  const getCategoryBadge = (category: string) => {
    switch (category) {
      case 'environmental':
        return <Badge className="bg-green-100 text-green-800">Environmental</Badge>;
      case 'social':
        return <Badge className="bg-blue-100 text-blue-800">Social</Badge>;
      case 'governance':
        return <Badge className="bg-purple-100 text-purple-800">Governance</Badge>;
      default:
        return <Badge variant="outline">{category}</Badge>;
    }
  };

  if (profile?.role !== 'admin') {
    return (
      <div className="text-center py-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h1>
        <p className="text-gray-600">You don't have permission to access system settings.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
      </div>
    );
  }

  const groupedParameters = parameters.reduce((acc, param) => {
    const key = `${param.category}-${param.subcategory || 'Other'}`;
    if (!acc[key]) acc[key] = [];
    acc[key].push(param);
    return acc;
  }, {} as Record<string, Parameter[]>);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">System Settings</h1>
          <p className="text-gray-600 dark:text-gray-400">Configure ESG parameters and system settings</p>
        </div>
        <div className="flex items-center space-x-4">
          <Badge className="bg-green-100 text-green-800">
            {parameters.length} Parameters
          </Badge>
          <div className="flex items-center space-x-2">
            <Sun className="h-4 w-4" />
            <Switch checked={darkMode} onCheckedChange={toggleDarkMode} />
            <Moon className="h-4 w-4" />
          </div>
        </div>
      </div>

      <Tabs defaultValue="parameters" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="parameters" className="flex items-center">
            <Database className="mr-2 h-4 w-4" />
            Parameters
          </TabsTrigger>
          <TabsTrigger value="security" className="flex items-center">
            <Shield className="mr-2 h-4 w-4" />
            Security
          </TabsTrigger>
          <TabsTrigger value="notifications" className="flex items-center">
            <Bell className="mr-2 h-4 w-4" />
            Notifications
          </TabsTrigger>
          <TabsTrigger value="general" className="flex items-center">
            <Settings className="mr-2 h-4 w-4" />
            General
          </TabsTrigger>
        </TabsList>

        <TabsContent value="parameters" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">ESG Parameters Management</h2>
            <Button onClick={handleCreateParameter} className="bg-green-600 hover:bg-green-700">
              <Plus className="mr-2 h-4 w-4" />
              Add Parameter
            </Button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Parameters List */}
            <Card>
              <CardHeader>
                <CardTitle>All Parameters</CardTitle>
                <CardDescription>Manage ESG data collection parameters</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 max-h-96 overflow-y-auto">
                {Object.entries(groupedParameters).map(([key, params]) => {
                  const [category, subcategory] = key.split('-');
                  return (
                    <div key={key}>
                      <h3 className="font-semibold text-sm uppercase text-gray-500 mb-2">
                        {category} - {subcategory}
                      </h3>
                      <div className="space-y-2">
                        {params.map((param) => (
                          <div
                            key={param.id}
                            className={`p-3 border rounded-lg ${
                              editingParameter?.id === param.id ? 'border-green-300 bg-green-50' : 'border-gray-200'
                            }`}
                          >
                            <div className="flex justify-between items-start">
                              <div className="flex-1">
                                <div className="flex items-center space-x-2 mb-1">
                                  <h4 className="font-medium text-sm">{param.name}</h4>
                                  {getCategoryBadge(param.category)}
                                  <Badge variant={param.is_active ? "default" : "secondary"} className="text-xs">
                                    {param.is_active ? "Active" : "Inactive"}
                                  </Badge>
                                </div>
                                <p className="text-xs text-gray-600">Unit: {param.unit}</p>
                                <p className="text-xs text-gray-600">
                                  Factor: {param.factor ? Number(param.factor).toFixed(4) : 'N/A'}
                                </p>
                                {param.description && (
                                  <p className="text-xs text-gray-500 mt-1">{param.description}</p>
                                )}
                              </div>
                              <div className="flex space-x-1">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleEditParameter(param)}
                                >
                                  <Edit className="h-3 w-3" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleDeleteParameter(param.id)}
                                  className="text-red-600 hover:text-red-700"
                                >
                                  <Trash2 className="h-3 w-3" />
                                </Button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>

            {/* Parameter Form */}
            <Card>
              <CardHeader>
                <CardTitle>
                  {isCreating ? 'Create Parameter' : editingParameter ? 'Edit Parameter' : 'Parameter Details'}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {(isCreating || editingParameter) ? (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label>Parameter Name</Label>
                      <Input
                        value={formData.name}
                        onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                        placeholder="Enter parameter name"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Category</Label>
                      <select
                        value={formData.category}
                        onChange={(e) => {
                          const newCategory = e.target.value as 'environmental' | 'social' | 'governance';
                          setFormData(prev => ({ 
                            ...prev, 
                            category: newCategory,
                            subcategory: '', // Reset subcategory when category changes
                            factor: newCategory === 'environmental' ? 1.0 : 0 // Reset factor based on category
                          }));
                        }}
                        className="w-full p-2 border border-gray-300 rounded-md"
                      >
                        <option value="environmental">Environmental</option>
                        <option value="social">Social</option>
                        <option value="governance">Governance</option>
                      </select>
                    </div>

                    <div className="space-y-2">
                      <Label>Subcategory</Label>
                      <select
                        value={formData.subcategory}
                        onChange={(e) => setFormData(prev => ({ ...prev, subcategory: e.target.value }))}
                        className="w-full p-2 border border-gray-300 rounded-md"
                      >
                        <option value="">Select subcategory</option>
                        {subcategoryOptions[formData.category].map((sub) => (
                          <option key={sub} value={sub}>{sub}</option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-2">
                      <Label>Unit</Label>
                      <Input
                        value={formData.unit}
                        onChange={(e) => setFormData(prev => ({ ...prev, unit: e.target.value }))}
                        placeholder="e.g., kWh, MT, Count, %"
                      />
                    </div>

                    {formData.category === 'environmental' && (
                      <div className="space-y-2">
                        <Label>Conversion Factor (for CO2 emissions)</Label>
                        <Input
                          type="number"
                          step="0.0001"
                          value={formData.factor}
                          onChange={(e) => setFormData(prev => ({ ...prev, factor: parseFloat(e.target.value) || 0 }))}
                          placeholder="e.g., 0.5 (kg CO2 per unit)"
                        />
                        <p className="text-xs text-gray-500">Factor used to calculate CO2 emissions from this parameter</p>
                      </div>
                    )}

                    <div className="space-y-2">
                      <Label>Description</Label>
                      <Textarea
                        value={formData.description}
                        onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                        placeholder="Parameter description"
                        rows={3}
                      />
                    </div>

                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={formData.is_active}
                        onCheckedChange={(checked) => setFormData(prev => ({ ...prev, is_active: checked }))}
                      />
                      <Label>Active Parameter</Label>
                    </div>

                    <div className="flex space-x-3">
                      <Button
                        onClick={handleSaveParameter}
                        disabled={!formData.name.trim() || !formData.unit.trim() || !formData.subcategory}
                        className="flex-1 bg-green-600 hover:bg-green-700"
                      >
                        <Save className="mr-2 h-4 w-4" />
                        {isCreating ? 'Create' : 'Update'}
                      </Button>
                      <Button
                        onClick={() => {
                          setEditingParameter(null);
                          setIsCreating(false);
                        }}
                        variant="outline"
                        className="flex-1"
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <Database className="mx-auto h-12 w-12 mb-4 opacity-50" />
                    <p>Select a parameter to edit or create a new one.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="security" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Shield className="mr-2 h-5 w-5" />
                Security Settings
              </CardTitle>
              <CardDescription>Manage security and access control settings</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <h3 className="font-medium">Two-Factor Authentication</h3>
                    <p className="text-sm text-gray-600">Require 2FA for admin accounts</p>
                  </div>
                  <Switch />
                </div>
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <h3 className="font-medium">Password Requirements</h3>
                    <p className="text-sm text-gray-600">Enforce strong password policies</p>
                  </div>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <h3 className="font-medium">Session Timeout</h3>
                    <p className="text-sm text-gray-600">Auto-logout after inactivity</p>
                  </div>
                  <Switch defaultChecked />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Bell className="mr-2 h-5 w-5" />
                Notification Settings
              </CardTitle>
              <CardDescription>Configure system notifications and alerts</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <h3 className="font-medium">Email Notifications</h3>
                    <p className="text-sm text-gray-600">Send email alerts for important events</p>
                  </div>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <h3 className="font-medium">Data Entry Alerts</h3>
                    <p className="text-sm text-gray-600">Notify approvers of pending entries</p>
                  </div>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <h3 className="font-medium">System Maintenance</h3>
                    <p className="text-sm text-gray-600">Notify users of scheduled maintenance</p>
                  </div>
                  <Switch />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="general" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Settings className="mr-2 h-5 w-5" />
                General Settings
              </CardTitle>
              <CardDescription>Configure general system preferences</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Organization Name</Label>
                  <Input defaultValue="ESG Data Portal" />
                </div>
                <div className="space-y-2">
                  <Label>Default Timezone</Label>
                  <Input defaultValue="UTC" />
                </div>
                <div className="space-y-2">
                  <Label>Data Retention Period (months)</Label>
                  <Input type="number" defaultValue="60" />
                </div>
                <Button className="bg-green-600 hover:bg-green-700">
                  <Save className="mr-2 h-4 w-4" />
                  Save Settings
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
