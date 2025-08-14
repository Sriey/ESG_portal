
import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Plus, Edit, Building2, MapPin, Save, X } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { Database } from '@/integrations/supabase/types';

type Site = Database['public']['Tables']['sites']['Row'];

export default function AdminSites() {
  const { profile } = useAuth();
  const { toast } = useToast();
  const [sites, setSites] = useState<Site[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingSite, setEditingSite] = useState<Site | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    location: '',
    description: '',
    is_active: true,
  });

  useEffect(() => {
    if (profile?.role === 'admin') {
      fetchSites();
    }
  }, [profile]);

  const fetchSites = async () => {
    try {
      const { data, error } = await supabase
        .from('sites')
        .select('*')
        .order('name');

      if (error) throw error;
      setSites(data || []);
    } catch (error) {
      console.error('Error fetching sites:', error);
      toast({
        title: "Error",
        description: "Failed to load sites.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      if (editingSite) {
        // Update existing site
        const { error } = await supabase
          .from('sites')
          .update({
            name: formData.name,
            location: formData.location,
            description: formData.description,
            is_active: formData.is_active,
            updated_at: new Date().toISOString(),
          })
          .eq('id', editingSite.id);

        if (error) throw error;
        toast({ title: "Success", description: "Site updated successfully." });
      } else {
        // Create new site
        const { error } = await supabase
          .from('sites')
          .insert({
            name: formData.name,
            location: formData.location,
            description: formData.description,
            is_active: formData.is_active,
          });

        if (error) throw error;
        toast({ title: "Success", description: "Site created successfully." });
      }

      // Reset form and refresh data
      setEditingSite(null);
      setIsCreating(false);
      setFormData({ name: '', location: '', description: '', is_active: true });
      await fetchSites();
    } catch (error) {
      console.error('Error saving site:', error);
      toast({
        title: "Error",
        description: "Failed to save site.",
        variant: "destructive",
      });
    }
  };

  const handleEdit = (site: Site) => {
    setEditingSite(site);
    setFormData({
      name: site.name,
      location: site.location || '',
      description: site.description || '',
      is_active: site.is_active,
    });
    setIsCreating(false);
  };

  const handleCreate = () => {
    setIsCreating(true);
    setEditingSite(null);
    setFormData({ name: '', location: '', description: '', is_active: true });
  };

  const handleCancel = () => {
    setEditingSite(null);
    setIsCreating(false);
    setFormData({ name: '', location: '', description: '', is_active: true });
  };

  if (profile?.role !== 'admin') {
    return (
      <div className="text-center py-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h1>
        <p className="text-gray-600">You don't have permission to access site administration.</p>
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

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Site Administration</h1>
          <p className="text-gray-600">Manage organization sites and locations</p>
        </div>
        <Button onClick={handleCreate} className="bg-green-600 hover:bg-green-700">
          <Plus className="mr-2 h-4 w-4" />
          Add Site
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sites List */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Building2 className="mr-2 h-5 w-5" />
              Sites ({sites.length})
            </CardTitle>
            <CardDescription>All organization sites and locations</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {sites.map((site) => (
                <div
                  key={site.id}
                  className={`p-4 border rounded-lg ${
                    editingSite?.id === site.id ? 'border-green-300 bg-green-50' : 'border-gray-200'
                  }`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h3 className="font-semibold">{site.name}</h3>
                      <p className="text-sm text-gray-600 flex items-center">
                        <MapPin className="h-3 w-3 mr-1" />
                        {site.location}
                      </p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge variant={site.is_active ? "default" : "secondary"}>
                        {site.is_active ? "Active" : "Inactive"}
                      </Badge>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEdit(site)}
                      >
                        <Edit className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                  {site.description && (
                    <p className="text-sm text-gray-500">{site.description}</p>
                  )}
                  <p className="text-xs text-gray-400 mt-2">
                    Created: {new Date(site.created_at).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Edit/Create Form */}
        <Card>
          <CardHeader>
            <CardTitle>
              {isCreating ? 'Create New Site' : editingSite ? 'Edit Site' : 'Site Details'}
            </CardTitle>
            <CardDescription>
              {isCreating ? 'Add a new site to the organization' : 
               editingSite ? 'Modify site information' : 
               'Select a site to edit or create a new one'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {(isCreating || editingSite) ? (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Site Name</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Enter site name"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="location">Location</Label>
                  <Input
                    id="location"
                    value={formData.location}
                    onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
                    placeholder="Enter location"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Enter site description"
                    rows={3}
                  />
                </div>

                <div className="flex items-center space-x-2">
                  <Switch
                    id="is_active"
                    checked={formData.is_active}
                    onCheckedChange={(checked) => setFormData(prev => ({ ...prev, is_active: checked }))}
                  />
                  <Label htmlFor="is_active">Active Site</Label>
                </div>

                <div className="flex space-x-3">
                  <Button
                    onClick={handleSave}
                    disabled={!formData.name.trim()}
                    className="flex-1 bg-green-600 hover:bg-green-700"
                  >
                    <Save className="mr-2 h-4 w-4" />
                    {isCreating ? 'Create Site' : 'Update Site'}
                  </Button>
                  <Button
                    onClick={handleCancel}
                    variant="outline"
                    className="flex-1"
                  >
                    <X className="mr-2 h-4 w-4" />
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <Building2 className="mx-auto h-12 w-12 mb-4 opacity-50" />
                <p>Select a site to edit or create a new one.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
