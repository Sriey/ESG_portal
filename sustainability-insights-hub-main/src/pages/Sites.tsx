
import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Building2, MapPin, Activity, TrendingUp, Droplets, Zap, Wind, Recycle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Database } from '@/integrations/supabase/types';

type Site = Database['public']['Tables']['sites']['Row'];
type Parameter = Database['public']['Tables']['parameters']['Row'];
type ParameterEntry = Database['public']['Tables']['parameter_entries']['Row'] & {
  parameter: Parameter;
};

export default function Sites() {
  const [sites, setSites] = useState<Site[]>([]);
  const [selectedSite, setSelectedSite] = useState<Site | null>(null);
  const [siteEntries, setSiteEntries] = useState<ParameterEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSites();
  }, []);

  useEffect(() => {
    if (selectedSite) {
      fetchSiteData(selectedSite.id);
    }
  }, [selectedSite]);

  const fetchSites = async () => {
    try {
      const { data, error } = await supabase
        .from('sites')
        .select('*')
        .eq('is_active', true)
        .order('name');

      if (error) throw error;
      if (data && data.length > 0) {
        setSites(data);
        setSelectedSite(data[0]);
      }
    } catch (error) {
      console.error('Error fetching sites:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSiteData = async (siteId: string) => {
    try {
      const { data, error } = await supabase
        .from('parameter_entries')
        .select(`
          *,
          parameter:parameters(*)
        `)
        .eq('site_id', siteId)
        .eq('status', 'approved')
        .order('created_at', { ascending: false })
        .limit(50); // Show recent 50 entries

      if (error) throw error;
      setSiteEntries(data || []);
    } catch (error) {
      console.error('Error fetching site data:', error);
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'environmental':
        return <Droplets className="h-4 w-4" />;
      case 'social':
        return <Activity className="h-4 w-4" />;
      case 'governance':
        return <TrendingUp className="h-4 w-4" />;
      default:
        return <Building2 className="h-4 w-4" />;
    }
  };

  const getParameterIcon = (parameterName: string) => {
    if (parameterName.toLowerCase().includes('energy') || parameterName.toLowerCase().includes('electricity')) {
      return <Zap className="h-4 w-4 text-yellow-600" />;
    }
    if (parameterName.toLowerCase().includes('water')) {
      return <Droplets className="h-4 w-4 text-blue-600" />;
    }
    if (parameterName.toLowerCase().includes('waste')) {
      return <Recycle className="h-4 w-4 text-green-600" />;
    }
    if (parameterName.toLowerCase().includes('emission') || parameterName.toLowerCase().includes('air')) {
      return <Wind className="h-4 w-4 text-gray-600" />;
    }
    return <Activity className="h-4 w-4 text-purple-600" />;
  };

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
          <h1 className="text-3xl font-bold text-gray-900">Sites & ESG Data</h1>
          <p className="text-gray-600">Recent data entries by site location</p>
        </div>
        <Badge className="bg-green-100 text-green-800">
          {sites.length} Active Sites
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sites List */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Building2 className="mr-2 h-5 w-5" />
              Sites
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {sites.map((site) => (
              <Button
                key={site.id}
                variant={selectedSite?.id === site.id ? "default" : "ghost"}
                className={`w-full justify-start text-left ${
                  selectedSite?.id === site.id ? 'bg-green-600 hover:bg-green-700' : ''
                }`}
                onClick={() => setSelectedSite(site)}
              >
                <div className="flex flex-col items-start">
                  <span className="font-medium">{site.name}</span>
                  <span className="text-xs opacity-70 flex items-center">
                    <MapPin className="h-3 w-3 mr-1" />
                    {site.location}
                  </span>
                </div>
              </Button>
            ))}
          </CardContent>
        </Card>

        {/* Site Data Table */}
        <div className="lg:col-span-3">
          {selectedSite && (
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle className="text-2xl">{selectedSite.name}</CardTitle>
                    <CardDescription className="flex items-center">
                      <MapPin className="h-4 w-4 mr-1" />
                      {selectedSite.location}
                    </CardDescription>
                    {selectedSite.description && (
                      <p className="text-sm text-gray-500 mt-1">{selectedSite.description}</p>
                    )}
                  </div>
                  <Badge variant="outline">
                    {siteEntries.length} Recent Entries
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Parameter</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>Value</TableHead>
                        <TableHead>Unit</TableHead>
                        <TableHead>Period</TableHead>
                        <TableHead>Date Entered</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {siteEntries.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center py-8 text-gray-500">
                            No data entries found for this site.
                          </TableCell>
                        </TableRow>
                      ) : (
                        siteEntries.map((entry) => (
                          <TableRow key={entry.id}>
                            <TableCell className="font-medium">
                              <div className="flex items-center space-x-2">
                                {getParameterIcon(entry.parameter.name)}
                                <span>{entry.parameter.name}</span>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center space-x-2">
                                {getCategoryIcon(entry.parameter.category)}
                                <span className="capitalize">{entry.parameter.category}</span>
                              </div>
                            </TableCell>
                            <TableCell className="font-semibold">
                              {Number(entry.value).toLocaleString()}
                            </TableCell>
                            <TableCell>{entry.unit}</TableCell>
                            <TableCell>
                              {entry.reporting_month}/{entry.reporting_year}
                            </TableCell>
                            <TableCell>
                              {new Date(entry.created_at).toLocaleDateString()}
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
