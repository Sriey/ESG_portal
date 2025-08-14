
import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Leaf, Factory, Droplets, Trash2, Zap, Users } from 'lucide-react';
import { Database } from '@/integrations/supabase/types';

type ParameterEntry = Database['public']['Tables']['parameter_entries']['Row'];
type Parameter = Database['public']['Tables']['parameters']['Row'];
type Site = Database['public']['Tables']['sites']['Row'];

export default function Dashboard() {
  const [entries, setEntries] = useState<(ParameterEntry & { 
    parameter: Parameter;
    site: Site;
  })[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const { data, error } = await supabase
        .from('parameter_entries')
        .select(`
          *,
          parameter:parameters(*),
          site:sites(*)
        `)
        .eq('status', 'approved')
        .order('created_at', { ascending: false })
        .limit(1000);

      if (error) throw error;
      setEntries(data || []);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Calculate comprehensive metrics
  const totalEnergy = entries
    .filter(e => 
      e.parameter.name === 'Total electricity consumption' ||
      e.parameter.name === 'Electricity from renewable sources through PPA' ||
      e.parameter.name === 'Electricity from renewable sources from Rooftop'
    )
    .reduce((sum, e) => sum + Number(e.value), 0);

  const totalWaterUsage = entries
    .reduce((sum, e) => {
      const paramName = e.parameter.name;
      if (paramName === 'Total water withdrawal' || 
          paramName === 'Third-party water usage' || 
          paramName === 'Rainwater harvesting') {
        return sum + Number(e.value);
      }
      if (paramName === 'Recycled wastewater' || 
          paramName === 'Water discharged to third parties') {
        return sum - Number(e.value);
      }
      return sum;
    }, 0);

  const totalWaste = entries
    .filter(e => e.parameter.name === 'Total waste generated')
    .reduce((sum, e) => sum + Number(e.value), 0);

  const totalCO2 = entries
    .reduce((sum, e) => {
      if (e.parameter.factor) {
        return sum + (Number(e.value) * Number(e.parameter.factor));
      }
      return sum;
    }, 0);

  // Prepare trend data grouped by year-month
  const trendData = entries
    .reduce((acc, entry) => {
      const key = `${entry.reporting_year}-${String(entry.reporting_month).padStart(2, '0')}`;
      if (!acc[key]) {
        acc[key] = { 
          period: key, 
          energy: 0, 
          water: 0, 
          waste: 0, 
          co2: 0 
        };
      }
      
      const paramName = entry.parameter.name;
      const value = Number(entry.value);
      
      // Energy calculation
      if (paramName === 'Total electricity consumption' ||
          paramName === 'Electricity from renewable sources through PPA' ||
          paramName === 'Electricity from renewable sources from Rooftop') {
        acc[key].energy += value;
      }
      
      // Water calculation
      if (paramName === 'Total water withdrawal' || 
          paramName === 'Third-party water usage' || 
          paramName === 'Rainwater harvesting') {
        acc[key].water += value;
      } else if (paramName === 'Recycled wastewater' || 
                 paramName === 'Water discharged to third parties') {
        acc[key].water -= value;
      }
      
      // Waste calculation
      if (paramName === 'Total waste generated') {
        acc[key].waste += value;
      }
      
      // CO2 calculation
      if (entry.parameter.factor) {
        acc[key].co2 += value * Number(entry.parameter.factor);
      }
      
      return acc;
    }, {} as Record<string, { period: string; energy: number; water: number; waste: number; co2: number }>);

  const chartData = Object.values(trendData)
    .sort((a, b) => a.period.localeCompare(b.period))
    .slice(-12); // Last 12 periods

  // Manpower diversity data based on Employment & Workforce
  const manpowerData = [
    { 
      name: 'Male Employees', 
      value: entries
        .filter(e => e.parameter.name === 'Number of male employees')
        .reduce((sum, e) => sum + Number(e.value), 0) 
    },
    { 
      name: 'Female Employees', 
      value: entries
        .filter(e => e.parameter.name === 'Number of female employees')
        .reduce((sum, e) => sum + Number(e.value), 0) 
    },
    { 
      name: 'Contract Workers', 
      value: entries
        .filter(e => e.parameter.name === 'Number of contract workers (male & female)')
        .reduce((sum, e) => sum + Number(e.value), 0) 
    }
  ];

  const COLORS = ['#10b981', '#059669', '#047857'];

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-16 bg-gray-200 rounded"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">ESG Dashboard</h1>
          <p className="text-gray-600">ESG metrics overview</p>
        </div>
        <Badge className="bg-green-100 text-green-800">
          {entries.length} Total Records
        </Badge>
      </div>

      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="border-green-200">
  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
    <CardTitle className="text-sm font-medium text-gray-600">Total Energy</CardTitle>
    <Zap className="h-4 w-4 text-green-600" />
  </CardHeader>
  <CardContent>
    <div className="text-2xl font-bold text-gray-900">
      {totalEnergy >= 10000
        ? `${(totalEnergy / 1000).toLocaleString(undefined, { maximumFractionDigits: 1 })} MWh`
        : `${totalEnergy.toLocaleString()} kWh`}
    </div>
    <p className="text-xs text-gray-500">Comprehensive energy consumption</p>
  </CardContent>
</Card>

        <Card className="border-green-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Net Water Usage</CardTitle>
            <Droplets className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">
              {totalWaterUsage.toLocaleString()} KL
            </div>
            <p className="text-xs text-gray-500">Total - recycled - discharged</p>
          </CardContent>
        </Card>

        <Card className="border-green-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Waste Generated</CardTitle>
            <Trash2 className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">
              {totalWaste.toLocaleString()} MT
            </div>
            <p className="text-xs text-gray-500">Total waste produced</p>
          </CardContent>
        </Card>

        <Card className="border-green-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">CO2 Emissions</CardTitle>
            <Factory className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">
              {totalCO2.toLocaleString()} kg
            </div>
            <p className="text-xs text-gray-500">Cumulative emissions</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Energy trends</CardTitle>
            <CardDescription>Historical trends Energy indicators</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="2 4" />
                <XAxis dataKey="period" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="energy" stroke="#10b981" name="Energy (kWh)" strokeWidth={3}/>
                
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Net Water Usage Trends</CardTitle>
            <CardDescription>Historical trends for key ESG indicators</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="2 4" />
                <XAxis dataKey="period" />
                <YAxis />
                <Tooltip />
                
                <Line type="monotone" dataKey="water" stroke="#3b82f6" name="Water (KL)" strokeWidth={3}/>
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Waste Trends</CardTitle>
            <CardDescription>Historical trends for key ESG indicators</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="2 4" />
                <XAxis dataKey="period" />
                <YAxis />
                <Tooltip />
                
                <Line type="monotone" dataKey="waste" stroke="#f59e0b" name="Waste (MT)" strokeWidth={3}/>
                
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>CO2 Emission Trends</CardTitle>
            <CardDescription>Historical trends for key ESG indicators</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="2 4" />
                <XAxis dataKey="period" />
                <YAxis />
                <Tooltip />
                
                <Line type="monotone" dataKey="co2" stroke="#ef4444" name="CO2 (kg)"strokeWidth={3} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card>
  <CardHeader>
    <CardTitle>Manpower Distribution</CardTitle>
    <CardDescription>Full-time workforce breakdown by category</CardDescription>
  </CardHeader>
  <CardContent>
    <div className="space-y-4">
      {manpowerData
        .filter(entry => entry.name.toLowerCase() !== 'contract workers')
        .map((entry, index, filteredData) => {
          const total = filteredData.reduce((sum, item) => sum + item.value, 0);
          const percentage = (entry.value / total) * 100;

          return (
            <div key={index}>
              <div className="flex justify-between mb-1">
                <span className="text-sm font-medium" style={{ color: COLORS[index % COLORS.length] }}>
                  {entry.name}
                </span>
                <span className="text-sm text-muted-foreground">{percentage.toFixed(1)}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div
                  className="h-3 rounded-full"
                  style={{
                    width: `${percentage}%`,
                    backgroundColor: COLORS[index % COLORS.length],
                  }}
                />
              </div>
            </div>
          );
        })}
    </div>
  </CardContent>
</Card>

      </div>
    </div>
  );
}
