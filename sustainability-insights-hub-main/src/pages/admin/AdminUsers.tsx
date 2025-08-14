
import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Users, UserCheck, Shield, Save, Building } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { Database } from '@/integrations/supabase/types';

type Profile = Database['public']['Tables']['profiles']['Row'];
type Site = Database['public']['Tables']['sites']['Row'];
type UserSiteAssignment = Database['public']['Tables']['user_site_assignments']['Row'];

export default function AdminUsers() {
  const { profile } = useAuth();
  const { toast } = useToast();
  const [users, setUsers] = useState<Profile[]>([]);
  const [sites, setSites] = useState<Site[]>([]);
  const [userSiteAssignments, setUserSiteAssignments] = useState<UserSiteAssignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingUser, setUpdatingUser] = useState<string | null>(null);
  const [updatingSiteAssignment, setUpdatingSiteAssignment] = useState<string | null>(null);

  useEffect(() => {
    if (profile?.role === 'admin') {
      fetchUsers();
    }
  }, [profile]);

  const fetchUsers = async () => {
    try {
      const [usersResponse, sitesResponse, assignmentsResponse] = await Promise.all([
        supabase
          .from('profiles')
          .select('*')
          .order('created_at', { ascending: false }),
        supabase
          .from('sites')
          .select('*')
          .eq('is_active', true)
          .order('name'),
        supabase
          .from('user_site_assignments')
          .select('*')
      ]);

      if (usersResponse.error) throw usersResponse.error;
      if (sitesResponse.error) throw sitesResponse.error;
      if (assignmentsResponse.error) throw assignmentsResponse.error;

      setUsers(usersResponse.data || []);
      setSites(sitesResponse.data || []);
      setUserSiteAssignments(assignmentsResponse.data || []);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast({
        title: "Error",
        description: "Failed to load users and sites.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleRoleUpdate = async (userId: string, newRole: 'user' | 'approver' | 'admin') => {
    setUpdatingUser(userId);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ 
          role: newRole,
          updated_at: new Date().toISOString()
        })
        .eq('id', userId);

      if (error) throw error;

      toast({
        title: "Success",
        description: "User role updated successfully.",
      });

      // Refresh the users list
      await fetchUsers();
    } catch (error) {
      console.error('Error updating user role:', error);
      toast({
        title: "Error",
        description: "Failed to update user role.",
        variant: "destructive",
      });
    } finally {
      setUpdatingUser(null);
    }
  };

  const handleSiteAssignment = async (userId: string, siteId: string, assigned: boolean) => {
    setUpdatingSiteAssignment(userId);
    try {
      if (assigned) {
        // Add assignment
        const { error } = await supabase
          .from('user_site_assignments')
          .insert({ user_id: userId, site_id: siteId });
        
        if (error) throw error;
      } else {
        // Remove assignment
        const { error } = await supabase
          .from('user_site_assignments')
          .delete()
          .eq('user_id', userId)
          .eq('site_id', siteId);
        
        if (error) throw error;
      }

      toast({
        title: "Success",
        description: `Site assignment ${assigned ? 'added' : 'removed'} successfully.`,
      });

      // Refresh the data
      await fetchUsers();
    } catch (error) {
      console.error('Error updating site assignment:', error);
      toast({
        title: "Error",
        description: "Failed to update site assignment.",
        variant: "destructive",
      });
    } finally {
      setUpdatingSiteAssignment(null);
    }
  };

  const getUserSiteAssignments = (userId: string) => {
    return userSiteAssignments.filter(assignment => assignment.user_id === userId);
  };

  const isSiteAssigned = (userId: string, siteId: string) => {
    return userSiteAssignments.some(assignment => 
      assignment.user_id === userId && assignment.site_id === siteId
    );
  };

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'admin':
        return <Badge className="bg-red-100 text-red-800"><Shield className="mr-1 h-3 w-3" />Admin</Badge>;
      case 'approver':
        return <Badge className="bg-blue-100 text-blue-800"><UserCheck className="mr-1 h-3 w-3" />Approver</Badge>;
      case 'user':
        return <Badge className="bg-green-100 text-green-800"><Users className="mr-1 h-3 w-3" />User</Badge>;
      default:
        return <Badge variant="outline">{role}</Badge>;
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'admin':
        return 'border-red-200 bg-red-50';
      case 'approver':
        return 'border-blue-200 bg-blue-50';
      case 'user':
        return 'border-green-200 bg-green-50';
      default:
        return 'border-gray-200';
    }
  };

  if (profile?.role !== 'admin') {
    return (
      <div className="text-center py-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h1>
        <p className="text-gray-600">You don't have permission to access user administration.</p>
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

  const usersByRole = users.reduce((acc, user) => {
    if (!acc[user.role]) acc[user.role] = [];
    acc[user.role].push(user);
    return acc;
  }, {} as Record<string, Profile[]>);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">User Administration</h1>
          <p className="text-gray-600">Manage user accounts and permissions</p>
        </div>
        <Badge className="bg-blue-100 text-blue-800">
          {users.length} Total Users
        </Badge>
      </div>

      {/* User Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border-green-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-green-600">Users</p>
                <p className="text-2xl font-bold text-green-700">
                  {usersByRole.user?.length || 0}
                </p>
              </div>
              <Users className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-blue-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-blue-600">Approvers</p>
                <p className="text-2xl font-bold text-blue-700">
                  {usersByRole.approver?.length || 0}
                </p>
              </div>
              <UserCheck className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-red-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-red-600">Admins</p>
                <p className="text-2xl font-bold text-red-700">
                  {usersByRole.admin?.length || 0}
                </p>
              </div>
              <Shield className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Users List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Users className="mr-2 h-5 w-5" />
            All Users
          </CardTitle>
          <CardDescription>
            Manage user roles and permissions
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {users.map((user) => (
              <div
                key={user.id}
                className={`p-4 border rounded-lg ${getRoleColor(user.role)}`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3">
                      <div>
                        <h3 className="font-semibold">
                          {user.first_name} {user.last_name}
                        </h3>
                        <p className="text-sm text-gray-600">{user.email}</p>
                      </div>
                      {getRoleBadge(user.role)}
                    </div>
                    <p className="text-xs text-gray-500 mt-2">
                      Joined: {new Date(user.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <div className="flex items-center space-x-2">
                      <Select
                        value={user.role}
                        onValueChange={(newRole: 'user' | 'approver' | 'admin') => 
                          handleRoleUpdate(user.id, newRole)
                        }
                        disabled={updatingUser === user.id}
                      >
                        <SelectTrigger className="w-32">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-white z-50">
                          <SelectItem value="user">User</SelectItem>
                          <SelectItem value="approver">Approver</SelectItem>
                          <SelectItem value="admin">Admin</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>

                {/* Site Assignments */}
                {(user.role === 'user' || user.role === 'approver') && (
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <div className="flex items-center gap-2 mb-3">
                      <Building className="h-4 w-4 text-gray-600" />
                      <span className="font-medium text-sm text-gray-700">Site Assignments</span>
                      <Badge variant="outline" className="text-xs">
                        {getUserSiteAssignments(user.id).length} assigned
                      </Badge>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                      {sites.map((site) => (
                        <div key={site.id} className="flex items-center space-x-2">
                          <Checkbox
                            id={`${user.id}-${site.id}`}
                            checked={isSiteAssigned(user.id, site.id)}
                            onCheckedChange={(checked) => 
                              handleSiteAssignment(user.id, site.id, checked as boolean)
                            }
                            disabled={updatingSiteAssignment === user.id}
                          />
                          <label 
                            htmlFor={`${user.id}-${site.id}`}
                            className="text-xs text-gray-600 cursor-pointer"
                          >
                            {site.name}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
