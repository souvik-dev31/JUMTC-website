'use client';

import React, { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase-browser';
import { 
  Cpu, LayoutDashboard, Users, FileText, 
  Newspaper, Calendar, Rocket, Loader2, Lock, Mail 
} from 'lucide-react';
import AdminDashboardView from './AdminDashboardView'; // We will create this below
import { useRouter } from 'next/navigation';

export default function AdminPage() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const supabase = createClient();
  const router = useRouter();

  useEffect(() => {
    const checkUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
      setLoading(false);
    };
    checkUser();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-cyan-500 animate-spin" />
      </div>
    );
  }

  // --- RENDER LOGIN IF NOT LOGGED IN ---
  if (!user) {
    // redirect to login page
    router.push('/login');
  }

  // --- RENDER DASHBOARD CONTENT IF LOGGED IN ---
  return <AdminDashboardView />;
}