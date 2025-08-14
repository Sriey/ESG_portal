
import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { CheckCircle, XCircle, Clock, Eye, MessageSquare } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { Database } from '@/integrations/supabase/types';

type ParameterEntry = Database['public']['Tables']['parameter_entries']['Row'] & {
  parameter: Database['public']['Tables']['parameters']['Row'];
  site: Database['public']['Tables']['sites']['Row'];
};

export default function Approval() {
  const { user, profile } = useAuth();
  const { toast } = useToast();
  const [entries, setEntries] = useState<ParameterEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedEntry, setSelectedEntry] = useState<ParameterEntry | null>(null);
  const [approvalNotes, setApprovalNotes] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    if (profile?.role === 'approver' || profile?.role === 'admin') {
      fetchPendingEntries();
    }
  }, [profile]);

  const fetchPendingEntries = async () => {
    try {
      const { data, error } = await supabase
        .from('parameter_entries')
        .select(`
          *,
          parameter:parameters(*),
          site:sites(*)
        `)
        .eq('status', 'pending')
        .order('created_at', { ascending: false });

      if (error) throw error;

      setEntries(data || []);
    } catch (error) {
      console.error('Error fetching pending entries:', error);
      toast({
        title: "Error",
        description: "Failed to load pending entries.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleApproval = async (entryId: string, status: 'approved' | 'rejected') => {
    if (!user) return;

    setActionLoading(true);
    try {
      const { error } = await supabase
        .from('parameter_entries')
        .update({
          status,
          approved_by: user.id,
          approved_at: new Date().toISOString(),
          notes: approvalNotes || null,
        })
        .eq('id', entryId);

      if (error) throw error;

      toast({
        title: "Success",
        description: `Entry ${status} successfully.`,
      });

      // Refresh the list
      await fetchPendingEntries();
      setSelectedEntry(null);
      setApprovalNotes('');
    } catch (error) {
      console.error('Error updating entry:', error);
      toast({
        title: "Error",
        description: `Failed to ${status} entry.`,
        variant: "destructive",
      });
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge className="bg-yellow-100 text-yellow-800"><Clock className="mr-1 h-3 w-3" />Pending</Badge>;
      case 'approved':
        return <Badge className="bg-green-100 text-green-800"><CheckCircle className="mr-1 h-3 w-3" />Approved</Badge>;
      case 'rejected':
        return <Badge className="bg-red-100 text-red-800"><XCircle className="mr-1 h-3 w-3" />Rejected</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  if (profile?.role !== 'approver' && profile?.role !== 'admin') {
    return (
      <div className="text-center py-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h1>
        <p className="text-gray-600">You don't have permission to access the approval page.</p>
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
          <h1 className="text-3xl font-bold text-gray-900">Data Approval</h1>
          <p className="text-gray-600">Review and approve pending ESG data entries</p>
        </div>
        <Badge className="bg-yellow-100 text-yellow-800">
          {entries.length} Pending Approvals
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pending Entries List - Left Side */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Clock className="mr-2 h-5 w-5" />
              Pending Entries
            </CardTitle>
            <CardDescription>
              Data entries awaiting approval
            </CardDescription>
          </CardHeader>
          <CardContent>
            {entries.length === 0 ? (
              <p className="text-center text-gray-500 py-8">No pending entries found.</p>
            ) : (
              <div className="space-y-4 max-h-[600px] overflow-y-auto">
                {entries.map((entry) => (
                  <div
                    key={entry.id}
                    className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                      selectedEntry?.id === entry.id
                        ? 'border-green-300 bg-green-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                    onClick={() => setSelectedEntry(entry)}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-semibold text-sm">{entry.parameter.name}</h3>
                      {getStatusBadge(entry.status)}
                    </div>
                    <div className="space-y-1 text-sm text-gray-600">
                      <p><strong>Site:</strong> {entry.site.name}</p>
                      <p><strong>Value:</strong> {Number(entry.value).toLocaleString()} {entry.unit}</p>
                      <p><strong>Period:</strong> {entry.reporting_month}/{entry.reporting_year}</p>
                      <p><strong>Submitted:</strong> {new Date(entry.created_at).toLocaleDateString()}</p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      className="mt-2"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedEntry(entry);
                      }}
                    >
                      <Eye className="mr-1 h-3 w-3" />
                      Review
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Entry Details & Approval - Right Side */}
        <Card className="lg:order-last">
          <CardHeader>
            <CardTitle className="flex items-center">
              <MessageSquare className="mr-2 h-5 w-5" />
              Entry Review
            </CardTitle>
            <CardDescription>
              {selectedEntry ? 'Review and approve/reject the selected entry' : 'Select an entry to review'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {selectedEntry ? (
              <div className="space-y-6">
                {/* Entry Details */}
                <div className="bg-gray-50 p-4 rounded-lg space-y-3">
                  <div className="grid grid-cols-1 gap-4 text-sm">
                    <div>
                      <Label className="font-semibold">Parameter</Label>
                      <p className="text-gray-600">{selectedEntry.parameter.name}</p>
                    </div>
                    <div>
                      <Label className="font-semibold">Category</Label>
                      <p className="text-gray-600 capitalize">{selectedEntry.parameter.category}</p>
                    </div>
                    <div>
                      <Label className="font-semibold">Site</Label>
                      <p className="text-gray-600">{selectedEntry.site.name}</p>
                    </div>
                    <div>
                      <Label className="font-semibold">Location</Label>
                      <p className="text-gray-600">{selectedEntry.site.location}</p>
                    </div>
                    <div>
                      <Label className="font-semibold">Value</Label>
                      <p className="text-gray-600 font-semibold">
                        {Number(selectedEntry.value).toLocaleString()} {selectedEntry.unit}
                      </p>
                    </div>
                    <div>
                      <Label className="font-semibold">Reporting Period</Label>
                      <p className="text-gray-600">
                        {selectedEntry.reporting_month}/{selectedEntry.reporting_year}
                      </p>
                    </div>
                    {selectedEntry.parameter.factor && (
                      <div>
                        <Label className="font-semibold">CO2 Emissions</Label>
                        <p className="text-gray-600 font-semibold text-green-600">
                          {(Number(selectedEntry.value) * Number(selectedEntry.parameter.factor)).toFixed(2)} kg CO2
                        </p>
                      </div>
                    )}
                  </div>
                  {selectedEntry.notes && (
                    <div>
                      <Label className="font-semibold">Submission Notes</Label>
                      <p className="text-gray-600 text-sm">{selectedEntry.notes}</p>
                    </div>
                  )}
                </div>

                {/* Approval Notes */}
                <div className="space-y-2">
                  <Label htmlFor="approval-notes">Approval Notes (Optional)</Label>
                  <Textarea
                    id="approval-notes"
                    value={approvalNotes}
                    onChange={(e) => setApprovalNotes(e.target.value)}
                    placeholder="Add any notes about this approval/rejection..."
                    rows={3}
                  />
                </div>

                {/* Action Buttons */}
                <div className="flex space-x-3">
                  <Button
                    onClick={() => handleApproval(selectedEntry.id, 'approved')}
                    disabled={actionLoading}
                    className="flex-1 bg-green-600 hover:bg-green-700"
                  >
                    <CheckCircle className="mr-2 h-4 w-4" />
                    Approve
                  </Button>
                  <Button
                    onClick={() => handleApproval(selectedEntry.id, 'rejected')}
                    disabled={actionLoading}
                    variant="destructive"
                    className="flex-1"
                  >
                    <XCircle className="mr-2 h-4 w-4" />
                    Reject
                  </Button>
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <MessageSquare className="mx-auto h-12 w-12 mb-4 opacity-50" />
                <p>Select an entry from the list to review and approve.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
