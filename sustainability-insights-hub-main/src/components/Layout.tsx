
import { ReactNode } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { 
  Leaf,
  BarChart3,
  FileText,
  Settings,
  Users,
  Building2,
  LogOut,
  Plus,
  TrendingUp,
  Info,
  CheckCircle
} from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  // Navigation items for regular users
  const userNavigationItems = [
    { name: 'Dashboard', path: '/dashboard', icon: BarChart3 },
    { name: 'Data Entry', path: '/data-entry', icon: Plus },
    { name: 'About', path: '/about', icon: Info },
  ];

  // Navigation items for approvers
  const approverNavigationItems = [
    { name: 'Dashboard', path: '/dashboard', icon: BarChart3 },
    { name: 'Data Entry', path: '/data-entry', icon: Plus },
    { name: 'Sites', path: '/sites', icon: Building2 },
    { name: 'Approval', path: '/approval', icon: CheckCircle },
    { name: 'About', path: '/about', icon: Info },
  ];

  // Navigation items for admins (includes everything)
  const adminNavigationItems = [
    { name: 'Dashboard', path: '/dashboard', icon: BarChart3 },
    { name: 'Data Entry', path: '/data-entry', icon: Plus },
    { name: 'Sites', path: '/sites', icon: Building2 },
    { name: 'Reports', path: '/reports', icon: FileText },
    { name: 'Data Visualization', path: '/data-visualization', icon: TrendingUp },
    { name: 'About', path: '/about', icon: Info },
    { name: 'Approval', path: '/approval', icon: CheckCircle },
    { name: 'Admin Sites', path: '/admin/sites', icon: Building2 },
    { name: 'Admin Users', path: '/admin/users', icon: Users },
    { name: 'Admin Settings', path: '/admin/settings', icon: Settings },
    { name: 'Admin Factors', path: '/admin/factors', icon: Settings },
  ];

  // Choose navigation items based on user role
  const navigationItems = profile?.role === 'admin' 
    ? adminNavigationItems 
    : profile?.role === 'approver' 
      ? approverNavigationItems 
      : userNavigationItems;

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-green-100">
      {/* Header  Site name can be changed here*/}
      <header className="bg-white shadow-sm border-b border-green-200">
        <div className="px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              
              <img src="src/components/ui/Granules_logo_1.png"/>
              
              <h1 className="text-xl font-semibold text-gray-900">  Granules ESG Portal </h1> 
              
            </div>
            
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-700">
                {profile?.first_name} {profile?.last_name}
              </span>
              <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                profile?.role === 'admin' 
                  ? 'bg-red-100 text-red-800' 
                  : profile?.role === 'approver'
                    ? 'bg-orange-100 text-orange-800'
                    : 'bg-green-100 text-green-800'
              }`}>
                {profile?.role}
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => signOut()}
                className="text-gray-500 hover:text-gray-700"
              >
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <nav className="w-64 bg-white shadow-sm min-h-screen border-r border-green-200">
          <div className="p-4">
            <ul className="space-y-2">
              {navigationItems.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.path}>
                    <button
                      onClick={() => navigate(item.path)}
                      className={`w-full flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                        isActive(item.path)
                          ? 'bg-green-100 text-green-700'
                          : 'text-gray-600 hover:bg-green-50 hover:text-green-600'
                      }`}
                    >
                      <Icon className="mr-3 h-4 w-4" />
                      {item.name}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </nav>

        {/* Main Content */}
        <main className="flex-1 p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
