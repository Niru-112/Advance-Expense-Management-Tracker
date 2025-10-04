import React, { useState } from 'react';
import { 
  Menu, 
  X, 
  Home, 
  Users, 
  FileText, 
  CheckCircle, 
  BarChart3, 
  Settings,
  LogOut,
  Bell
} from 'lucide-react';
import useAuthStore from '../store/authStore';

import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const Layout = ({ children, title, activeTab }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/login');
  };

  const getNavigationItems = () => {
    const baseItems = [
      { id: 'dashboard', name: 'Dashboard', icon: Home, href: '/dashboard' },
    ];

    if (user?.role === 'ADMIN') {
      return [
        ...baseItems,
        { id: 'users', name: 'Users', icon: Users, href: '/dashboard/users' },
        { id: 'expenses', name: 'Expenses', icon: FileText, href: '/dashboard/expenses' },
        { id: 'approvals', name: 'Approvals', icon: CheckCircle, href: '/dashboard/approvals' },
        { id: 'analytics', name: 'Analytics', icon: BarChart3, href: '/dashboard/analytics' },
        { id: 'settings', name: 'Settings', icon: Settings, href: '/dashboard/settings' },
      ];
    } else if (user?.role === 'MANAGER') {
      return [
        ...baseItems,
        { id: 'expenses', name: 'Expenses', icon: FileText, href: '/dashboard/expenses' },
        { id: 'approvals', name: 'Approvals', icon: CheckCircle, href: '/dashboard/approvals' },
        { id: 'team', name: 'Team', icon: Users, href: '/dashboard/team' },
        { id: 'analytics', name: 'Analytics', icon: BarChart3, href: '/dashboard/analytics' },
      ];
    } else {
      return [
        ...baseItems,
        { id: 'expenses', name: 'My Expenses', icon: FileText, href: '/dashboard/expenses' },
        { id: 'submit', name: 'Submit Expense', icon: FileText, href: '/dashboard/submit' },
      ];
    }
  };

  const navigationItems = getNavigationItems();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile sidebar */}
      <div className={`fixed inset-0 z-40 lg:hidden ${sidebarOpen ? 'block' : 'hidden'}`}>
        <div className="fixed inset-0 bg-gray-600 bg-opacity-75" onClick={() => setSidebarOpen(false)} />
        <div className="relative flex-1 flex flex-col max-w-xs w-full bg-white">
          <div className="absolute top-0 right-0 -mr-12 pt-2">
            <button
              type="button"
              className="ml-1 flex items-center justify-center h-10 w-10 rounded-full focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white"
              onClick={() => setSidebarOpen(false)}
            >
              <X className="h-6 w-6 text-white" />
            </button>
          </div>
          <SidebarContent navigationItems={navigationItems} activeTab={activeTab} />
        </div>
      </div>

      {/* Desktop sidebar */}
      <div className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0">
        <div className="flex-1 flex flex-col min-h-0 bg-white border-r border-gray-200">
          <SidebarContent navigationItems={navigationItems} activeTab={activeTab} />
        </div>
      </div>

      {/* Main content */}
      <div className="lg:pl-64 flex flex-col flex-1">
        {/* Top navigation */}
        <div className="sticky top-0 z-10 flex-shrink-0 flex h-16 bg-white border-b border-gray-200">
          <button
            type="button"
            className="px-4 border-r border-gray-200 text-gray-500 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary-500 lg:hidden"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="h-6 w-6" />
          </button>
          <div className="flex-1 px-4 flex justify-between">
            <div className="flex-1 flex">
              <div className="w-full flex md:ml-0">
                <div className="relative w-full text-gray-400 focus-within:text-gray-600">
                  <h1 className="text-xl font-semibold text-gray-900 py-4">{title}</h1>
                </div>
              </div>
            </div>
            <div className="ml-4 flex items-center md:ml-6">
              <button
                type="button"
                className="bg-white p-1 rounded-full text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
              >
                <Bell className="h-6 w-6" />
              </button>
              <div className="ml-3 relative">
                <div className="flex items-center space-x-3">
                  <div className="text-sm">
                    <p className="font-medium text-gray-700">{user?.full_name}</p>
                    <p className="text-gray-500 capitalize">{user?.role?.toLowerCase()}</p>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="bg-white p-1 rounded-full text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                  >
                    <LogOut className="h-5 w-5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Page content */}
        <main className="flex-1 relative overflow-y-auto focus:outline-none">
          <div className="py-6">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
              {children}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

const SidebarContent = ({ navigationItems, activeTab }) => {
  return (
    <div className="flex-1 flex flex-col pt-5 pb-4 overflow-y-auto">
      <div className="flex items-center flex-shrink-0 px-4">
        <h2 className="text-lg font-semibold text-gray-900">Expense Manager</h2>
      </div>
      <nav className="mt-5 flex-1 px-2 space-y-1">
        {navigationItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          
          return (
            <a
              key={item.id}
              href={item.href}
              className={`group flex items-center px-2 py-2 text-sm font-medium rounded-md ${
                isActive
                  ? 'bg-primary-100 text-primary-900'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              <Icon
                className={`mr-3 h-6 w-6 ${
                  isActive ? 'text-primary-500' : 'text-gray-400 group-hover:text-gray-500'
                }`}
              />
              {item.name}
            </a>
          );
        })}
      </nav>
    </div>
  );
};

export default Layout;
