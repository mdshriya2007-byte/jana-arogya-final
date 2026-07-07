import { useEffect } from 'react';
import { base44 } from '@/api/base44Client';

export default function LogoutAction() {
  useEffect(() => {
    base44.auth.logout('/login');
  }, []);

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-white">
      <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
    </div>
  );
}