'use client';

import { useEffect, useState } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Users, UserCheck, UserX } from 'lucide-react';
import { apiGet } from '@/lib/api';

/* ================= TYPES ================= */

type DailyStat = {
  date: string;
  logins: number;
  registrations: number;
  password_changes: number;
};

type UserAnalyticsResponse = {
  success: boolean;
  data: {
    daily_stats: DailyStat[];
    guest_vs_registered: {
      guest: number;
      registered: number;
      total: number;
    };
  };
};

/* ================= COMPONENT ================= */

export function UserAnalyticsScreen() {
  const [stats, setStats] = useState<DailyStat[]>([]);
  const [split, setSplit] =
    useState<UserAnalyticsResponse['data']['guest_vs_registered'] | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const res = await apiGet<UserAnalyticsResponse>(
          '/api/analytics/users' // ✅ FIXED
        );

        if (res.success) {
          setStats(res.data.daily_stats);
          setSplit(res.data.guest_vs_registered);
        }
      } catch (err) {
        console.error('User analytics error:', err);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  if (loading) {
    return <div className="text-sm text-gray-500">Loading user analytics…</div>;
  }

  if (!split) {
    return <div className="text-sm text-red-600">Failed to load analytics</div>;
  }

  return (
    <div className="space-y-6">
      {/* USER SPLIT */}
      <div className="grid grid-cols-3 gap-4">
        <StatCard title="Total Users" value={split.total} icon={Users} />
        <StatCard title="Registered Users" value={split.registered} icon={UserCheck} />
        <StatCard title="Guest Users" value={split.guest} icon={UserX} />
      </div>

      <ChartCard
        title="Logins Per Day"
        data={stats}
        dataKey="logins"
        color="#3b82f6"
      />

      <ChartCard
        title="Registrations Per Day"
        data={stats}
        dataKey="registrations"
        color="#10b981"
      />

      <ChartCard
        title="Password Changes Per Day"
        data={stats}
        dataKey="password_changes"
        color="#f59e0b"
      />
    </div>
  );
}

/* ================= HELPERS ================= */

function StatCard({
  title,
  value,
  icon: Icon,
}: {
  title: string;
  value: number;
  icon: any;
}) {
  return (
    <Card className="border-gray-200">
      <CardContent className="pt-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-gray-600 mb-1">{title}</p>
            <p className="text-3xl font-semibold">{value}</p>
          </div>
          <div className="bg-blue-50 p-3 rounded-lg">
            <Icon className="w-5 h-5 text-blue-600" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function ChartCard({
  title,
  data,
  dataKey,
  color,
}: {
  title: string;
  data: DailyStat[];
  dataKey: 'logins' | 'registrations' | 'password_changes';
  color: string;
}) {
  return (
    <Card className="border-gray-200">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Line
              type="monotone"
              dataKey={dataKey}
              stroke={color}
              strokeWidth={3}
              dot={{ r: 4 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
