import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, ScatterChart, Scatter } from 'recharts';
import { TrendingUp, BarChart3, PieChart as PieChartIcon, Activity } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Database } from '@/integrations/supabase/types';

type Site = Database['public']['Tables']['sites']['Row'];
type Parameter = Database['public']['Tables']['parameters']['Row'];
type ParameterEntry = Database['public']['Tables']['parameter_entries']['Row'] & {
  parameter: Parameter;
  site: Site;
};

export default function DataVisualization() {
  const [entries, setEntries] = useState<ParameterEntry[]>([]);
  const [sites, setSites] = useState<Site[]>([]);
  const [parameters, setParameters] = useState<Parameter[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSite, setSelectedSite] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('environmental');

  const categories = ['environmental', 'social', 'governance'];
  const COLORS = ['#10b981', '#3b82f6', '#8b5cf6', '#f59e0b', '#ef4444', '#06b6d4'];

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [entriesResponse, sitesResponse, parametersResponse] = await Promise.all([
        supabase
          .from('parameter_entries')
          .select(`
            *,
            parameter:parameters(*),
            site:sites(*)
          `)
          .eq('status', 'approved')
          .order('created_at', { ascending: false })
          .limit(500),
        supabase.from('sites').select('*').order('name'),
        supabase.from('parameters').select('*').order('category, name'),
      ]);

      if (entriesResponse.data) setEntries(entriesResponse.data);
      if (sitesResponse.data) setSites(sitesResponse.data);
      if (parametersResponse.data) setParameters(parametersResponse.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Filter entries based on selections
  const filteredEntries = entries.filter(entry => {
    if (selectedSite && selectedSite !== 'all' && entry.site_id !== selectedSite) return false;
    if (selectedCategory && entry.parameter.category !== selectedCategory) return false;
    return true;
  });

  // Prepare data for different chart types
  const categoryDistribution = categories.map(category => ({
    name: category.charAt(0).toUpperCase() + category.slice(1),
    value: entries.filter(e => e.parameter.category === category).length,
  }));

  const monthlyTrends = filteredEntries
    .reduce((acc, entry) => {
      const key = `${entry.reporting_year}-${entry.reporting_month.toString().padStart(2, '0')}`;
      if (!acc[key]) {
        acc[key] = { month: key, totalEntries: 0, totalValue: 0 };
      }
      acc[key].totalEntries++;
      acc[key].totalValue += Number(entry.value);
      return acc;
    }, {} as Record<string, { month: string; totalEntries: number; totalValue: number }>);

  const trendData = Object.values(monthlyTrends)
    .sort((a, b) => a.month.localeCompare(b.month))
    .slice(-12);

  const siteComparison = sites.map(site => {
    const siteEntries = filteredEntries.filter(e => e.site_id === site.id);
    return {
      name: site.name.length > 15 ? site.name.substring(0, 15) + '...' : site.name,
      entries: siteEntries.length,
      avgValue: siteEntries.length > 0 
        ? siteEntries.reduce((sum, e) => sum + Number(e.value), 0) / siteEntries.length 
        : 0,
    };
  }).filter(item => item.entries > 0);

  const parameterAnalysis = parameters
    .filter(p => p.category === selectedCategory)
    .map(param => {
      const paramEntries = filteredEntries.filter(e => e.parameter_id === param.id);
      return {
        name: param.name.length > 20 ? param.name.substring(0, 20) + '...' : param.name,
        count: paramEntries.length,
        avgValue: paramEntries.length > 0 
          ? paramEntries.reduce((sum, e) => sum + Number(e.value), 0) / paramEntries.length 
          : 0,
        unit: param.unit,
      };
    })
    .filter(item => item.count > 0)
    .slice(0, 10);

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
          <h1 className="text-3xl font-bold text-gray-900">Data Visualization & Predictions</h1>
          <p className="text-gray-600">Advanced analytics and insights for ESG data</p>
        </div>
        <Badge className="bg-green-100 text-green-800">
          {filteredEntries.length} Records Analyzed
        </Badge>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Visualization Filters</CardTitle>
          <CardDescription>Customize the data view for detailed analysis</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Select value={selectedSite} onValueChange={setSelectedSite}>
                <SelectTrigger>
                  <SelectValue placeholder="All Sites" />
                </SelectTrigger>
                <SelectContent className="bg-white z-50">
                  <SelectItem value="all">All Sites</SelectItem>
                  {sites.map((site) => (
                    <SelectItem key={site.id} value={site.id}>
                      {site.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger>
                  <SelectValue placeholder="Select Category" />
                </SelectTrigger>
                <SelectContent className="bg-white z-50">
                  {categories.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category.charAt(0).toUpperCase() + category.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Chart Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <PieChartIcon className="mr-2 h-5 w-5" />
              ESG Category Distribution
            </CardTitle>
            <CardDescription>Overall distribution of data entries by ESG category</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={categoryDistribution}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {categoryDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Monthly Trends */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <TrendingUp className="mr-2 h-5 w-5" />
              Monthly Data Trends
            </CardTitle>
            <CardDescription>Data entry trends over the last 12 months</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="totalEntries" stroke="#10b981" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Site Comparison */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <BarChart3 className="mr-2 h-5 w-5" />
              Site Performance Comparison
            </CardTitle>
            <CardDescription>Data entries count by site location</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={siteComparison.slice(0, 8)}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} />
                <YAxis />
                <Tooltip />
                <Bar dataKey="entries" fill="#10b981" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Parameter Analysis */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Activity className="mr-2 h-5 w-5" />
              Parameter Analysis ({selectedCategory})
            </CardTitle>
            <CardDescription>Most tracked parameters in selected category</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={parameterAnalysis}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Predictions Section */}
      <Card>
        <CardHeader>
          <CardTitle>Predictive Analytics</CardTitle>
          <CardDescription>AI-powered insights and predictions (Coming Soon)</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-gradient-to-r from-green-50 to-green-100 p-6 rounded-lg">
              <h3 className="font-semibold text-green-800 mb-2">Environmental Forecast</h3>
              <p className="text-sm text-green-600">
                Based on current trends, energy consumption is projected to decrease by 5% next quarter.
              </p>
            </div>
            <div className="bg-gradient-to-r from-blue-50 to-blue-100 p-6 rounded-lg">
              <h3 className="font-semibold text-blue-800 mb-2">Social Impact Trend</h3>
              <p className="text-sm text-blue-600">
                Employee training hours show consistent growth, indicating improved workforce development.
              </p>
            </div>
            <div className="bg-gradient-to-r from-purple-50 to-purple-100 p-6 rounded-lg">
              <h3 className="font-semibold text-purple-800 mb-2">Governance Score</h3>
              <p className="text-sm text-purple-600">
                Overall governance metrics are trending upward with improved compliance rates.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
