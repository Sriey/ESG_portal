
import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { FileText, Download, Filter, Leaf, Users, Building, Calendar } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Database } from '@/integrations/supabase/types';

type ParameterEntry = Database['public']['Tables']['parameter_entries']['Row'];
type Parameter = Database['public']['Tables']['parameters']['Row'];
type Site = Database['public']['Tables']['sites']['Row'];

interface RecentEntry {
  id: string;
  siteName: string;
  parameterName: string;
  category: string;
  value: number;
  unit: string;
  month: number;
  year: number;
  createdAt: string;
  co2Equivalent: number;
  status: string;
}

export default function Reports() {
  const { toast } = useToast();
  const [recentEntries, setRecentEntries] = useState<RecentEntry[]>([]);
  const [sites, setSites] = useState<Site[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSite, setSelectedSite] = useState<string>('all');
  const [selectedYear, setSelectedYear] = useState<string>(new Date().getFullYear().toString());
  const [selectedMonth, setSelectedMonth] = useState<string>('all');

  useEffect(() => {
    fetchData();
  }, [selectedSite, selectedYear, selectedMonth]);

  const fetchData = async () => {
    setLoading(true);
    try {
      // Fetch sites
      const { data: sitesData, error: sitesError } = await supabase
        .from('sites')
        .select('*')
        .eq('is_active', true);

      if (sitesError) throw sitesError;
      setSites(sitesData || []);

      // Build query for recent parameter entries
      let query = supabase
        .from('parameter_entries')
        .select(`
          *,
          parameter:parameters(*),
          site:sites(*)
        `)
        .eq('reporting_year', parseInt(selectedYear))
        .order('created_at', { ascending: false })
        .limit(50);

      if (selectedSite !== 'all') {
        query = query.eq('site_id', selectedSite);
      }

      if (selectedMonth !== 'all') {
        query = query.eq('reporting_month', parseInt(selectedMonth));
      }

      const { data: entriesData, error: entriesError } = await query;

      if (entriesError) throw entriesError;

      // Process data to include CO2 calculations
      const processedEntries: RecentEntry[] = entriesData?.map((entry: any) => {
        let co2Equivalent = 0;
        
        // Calculate CO2 equivalent for environmental parameters
        if (entry.parameter.category === 'environmental' && entry.parameter.factor) {
          co2Equivalent = entry.value * Number(entry.parameter.factor);
        }

        return {
          id: entry.id,
          siteName: entry.site.name,
          parameterName: entry.parameter.name,
          category: entry.parameter.category,
          value: entry.value,
          unit: entry.unit,
          month: entry.reporting_month,
          year: entry.reporting_year,
          createdAt: new Date(entry.created_at).toLocaleDateString(),
          co2Equivalent,
          status: entry.status
        };
      }) || [];

      setRecentEntries(processedEntries);
    } catch (error) {
      console.error('Error fetching report data:', error);
      toast({
        title: "Error",
        description: "Failed to load report data.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const exportData = () => {
    const csvContent = generateCSV(recentEntries);
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `esg_report_${selectedYear}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const generateCSV = (data: RecentEntry[]) => {
    const header = 'Site,Parameter,Category,Value,Unit,Month,Year,CO2 Equivalent (kg),Status,Date Added\n';
    const rows = data.map(row => 
      `${row.siteName},${row.parameterName},${row.category},${row.value},${row.unit},${row.month},${row.year},${row.co2Equivalent.toFixed(2)},${row.status},${row.createdAt}`
    ).join('\n');
    return header + rows;
  };

  const getTotalCO2 = () => {
    return recentEntries
      .filter(entry => entry.status === 'approved')
      .reduce((total, entry) => total + entry.co2Equivalent, 0);
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      pending: { color: 'bg-yellow-100 text-yellow-800', label: 'Pending' },
      approved: { color: 'bg-green-100 text-green-800', label: 'Approved' },
      rejected: { color: 'bg-red-100 text-red-800', label: 'Rejected' }
    };
    
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;
    return <Badge className={config.color}>{config.label}</Badge>;
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'environmental':
        return <Leaf className="h-4 w-4 text-green-600" />;
      case 'social':
        return <Users className="h-4 w-4 text-blue-600" />;
      case 'governance':
        return <Building className="h-4 w-4 text-purple-600" />;
      default:
        return <FileText className="h-4 w-4" />;
    }
  };

  const months = [
    { value: 'all', label: 'All Months' },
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
          <h1 className="text-3xl font-bold text-gray-900">ESG Reports</h1>
          <p className="text-gray-600">Data with CO2 impact analysis</p>
        </div>
        <div className="flex items-center space-x-4">
          <Badge className="bg-green-100 text-green-800">
            Total CO2: {getTotalCO2().toFixed(2)} kg
          </Badge>
          <Badge className="bg-blue-100 text-blue-800">
            {recentEntries.length} Entries
          </Badge>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Filter className="mr-2 h-5 w-5" />
            Report Filters
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Site</label>
              <Select value={selectedSite} onValueChange={setSelectedSite}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Sites</SelectItem>
                  {sites.map((site) => (
                    <SelectItem key={site.id} value={site.id}>
                      {site.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Year</label>
              <Select value={selectedYear} onValueChange={setSelectedYear}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i).map((year) => (
                    <SelectItem key={year} value={year.toString()}>
                      {year}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Month</label>
              <Select value={selectedMonth} onValueChange={setSelectedMonth}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {months.map((month) => (
                    <SelectItem key={month.value} value={month.value}>
                      {month.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-end">
              <Button onClick={() => fetchData()} className="w-full">
                Apply Filters
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Recent Entries Table */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle className="flex items-center">
                <Calendar className="mr-2 h-5 w-5" />
                Data 
              </CardTitle>
              <CardDescription>
                      
              </CardDescription>
            </div>
            <Button onClick={exportData} variant="outline">
              <Download className="mr-2 h-4 w-4" />
              Export CSV
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {recentEntries.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No data entries found for the selected filters.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Site</TableHead>
                  <TableHead>Parameter</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Value</TableHead>
                  <TableHead>Unit</TableHead>
                  <TableHead>Period</TableHead>
                  <TableHead>CO2 Equivalent (kg)</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date Added</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentEntries.map((entry) => (
                  <TableRow key={entry.id}>
                    <TableCell className="font-medium">{entry.siteName}</TableCell>
                    <TableCell>
                      <div className="flex items-center">
                        {getCategoryIcon(entry.category)}
                        <span className="ml-2">{entry.parameterName}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="capitalize">
                        {entry.category}
                      </Badge>
                    </TableCell>
                    <TableCell>{entry.value.toLocaleString()}</TableCell>
                    <TableCell>{entry.unit}</TableCell>
                    <TableCell>{entry.month}/{entry.year}</TableCell>
                    <TableCell>
                      <span className={entry.co2Equivalent > 0 ? 'font-semibold text-red-600' : 'text-gray-400'}>
                        {entry.co2Equivalent > 0 ? entry.co2Equivalent.toFixed(2) : 'N/A'}
                      </span>
                    </TableCell>
                    <TableCell>{getStatusBadge(entry.status)}</TableCell>
                    <TableCell>{entry.createdAt}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
