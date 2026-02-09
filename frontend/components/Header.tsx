// frontend/components/Header.tsx
'use client';

import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/AuthProviderWrapper';

interface HeaderProps {
  onLogout?: () => void; // Optional onLogout prop for backward compatibility
}

export const Header = ({ onLogout }: HeaderProps) => {
  const router = useRouter();
  const auth = useAuth();

  const handleLogout = async () => {
    // If a custom logout function is provided, use it
    if (onLogout) {
      onLogout();
      return;
    }

    // Otherwise, use our custom logout function
    try {
      auth.logout();
      router.push('/(auth)/login');
    } catch (error) {
      console.error('Logout error:', error);
      // Fallback to redirect even if logout fails
      router.push('/(auth)/login');
    }
  };

  return (
    <header className="bg-white shadow">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <h1 className="text-xl font-semibold text-gray-900">Todo App</h1>
          </div>
          <div className="flex items-center">
            <div className="ml-3 relative">
              <div className="flex items-center space-x-4">
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-900">{auth.user?.name || 'User'}</p>
                  <p className="text-xs text-gray-500">{auth.user?.email || ''}</p>
                </div>
                <button
                  onClick={handleLogout}
                  className="ml-4 px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                  Logout
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};