
import { useState, useEffect } from 'react';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Loader2, Leaf, Users, Building } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Database } from '@/integrations/supabase/types';
import ExcelLikeDataEntry from '@/components/forms/ExcelLikeDataEntry';

type Site = Database['public']['Tables']['sites']['Row'];
type Parameter = Database['public']['Tables']['parameters']['Row'];

export default function DataEntry() {
  const { toast } = useToast();
  const [sites, setSites] = useState<Site[]>([]);
  const [parameters, setParameters] = useState<Parameter[]>([]);
  const [loading, setLoading] = useState(true);

  // Generate years from 2020 to current year
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: currentYear - 2019 }, (_, i) => 2020 + i);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [sitesResponse, parametersResponse] = await Promise.all([
        // Sites are now filtered by RLS policies based on user permissions
        supabase.from('sites').select('*').eq('is_active', true).order('name'),
        supabase.from('parameters').select('*').eq('is_active', true),
      ]);

      if (sitesResponse.data) setSites(sitesResponse.data);
      if (parametersResponse.data) setParameters(parametersResponse.data);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast({
        title: "Error",
        description: "Failed to load sites and parameters.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="h-8 w-8 animate-spin text-green-600" />
      </div>
    );
  }

  const environmentalCount = parameters.filter(p => p.category === 'environmental').length;
  const socialCount = parameters.filter(p => p.category === 'social').length;
  const governanceCount = parameters.filter(p => p.category === 'governance').length;

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900">Granules ESG Data Entry</h1>
        <p className="text-gray-600 mt-2">Submit environmental, social, and governance data for approval</p>
        <Badge className="bg-blue-100 text-blue-800 mt-4">
          All entries require approval
        </Badge>
      </div>

      <Tabs defaultValue="environmental" className="w-full">
        <TabsList className="grid w-full grid-cols-3 max-w-md mx-auto">
          <TabsTrigger value="environmental" className="flex flex-col items-center space-y-1">
            <Leaf className="h-4 w-4" />
            <span className="text-xs">Environmental</span>
            <Badge variant="outline" className="text-xs">
              {environmentalCount}
            </Badge>
          </TabsTrigger>
          <TabsTrigger value="social" className="flex flex-col items-center space-y-1">
            <Users className="h-4 w-4" />
            <span className="text-xs">Social</span>
            <Badge variant="outline" className="text-xs">
              {socialCount}
            </Badge>
          </TabsTrigger>
          <TabsTrigger value="governance" className="flex flex-col items-center space-y-1">
            <Building className="h-4 w-4" />
            <span className="text-xs">Governance</span>
            <Badge variant="outline" className="text-xs">
              {governanceCount}
            </Badge>
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="environmental" className="mt-8">
          <ExcelLikeDataEntry 
            sites={sites} 
            parameters={parameters} 
            category="environmental"
            availableYears={years}
          />
        </TabsContent>
        
        <TabsContent value="social" className="mt-8">
          <ExcelLikeDataEntry 
            sites={sites} 
            parameters={parameters} 
            category="social"
            availableYears={years}
          />
        </TabsContent>
        
        <TabsContent value="governance" className="mt-8">
          <ExcelLikeDataEntry 
            sites={sites} 
            parameters={parameters} 
            category="governance"
            availableYears={years}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
