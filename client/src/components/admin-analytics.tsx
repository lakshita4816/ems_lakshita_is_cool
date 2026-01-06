'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  Users,
  UserCheck,
  Activity,
  DollarSign,
  ShoppingCart,
  RefreshCw,
} from 'lucide-react';
import { apiGet } from '@/lib/api';

/* ================= TYPES ================= */

type OverviewResponse = {
  success: boolean;
  data: {
    visitors_today: number;
    logged_in_users_today: number;
    active_users_now: number;
    revenue_today: number;
    orders_today: number;
    refunds_today: number;
  };
};

type RevenueTrendItem = {
  month: string;
  revenue: number;
};

type RevenueTrendResponse = {
  success: boolean;
  data: RevenueTrendItem[];
};

/* ================= COMPONENT ================= */

export function AdminAnalytics() {
  const [overview, setOverview] =
    useState<OverviewResponse['data'] | null>(null);
  const [revenueTrend, setRevenueTrend] = useState<RevenueTrendItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadAnalytics() {
      try {
        const [overviewRes, revenueRes] = await Promise.all([
          apiGet<OverviewResponse>('/api/analytics/overview'),
          apiGet<RevenueTrendResponse>('/api/analytics/revenue-trend'),
        ]);

        if (overviewRes.success) {
          setOverview(overviewRes.data);
        }

        if (revenueRes.success) {
          setRevenueTrend(revenueRes.data);
        }
      } catch (err) {
        console.error('AdminAnalytics error:', err);
      } finally {
        setLoading(false);
      }
    }

    loadAnalytics();
  }, []);

  if (loading) {
    return <div className="text-sm text-gray-500">Loading analytics…</div>;
  }

  if (!overview) {
    return <div className="text-sm text-red-600">Failed to load analytics</div>;
  }

  return (
    <div className="space-y-6">
      {/* KPI ROW */}
      <div className="grid grid-cols-5 gap-4">
        <KpiCard title="Visitors Today" value={overview.visitors_today} icon={Users} />
        <KpiCard title="Logged-in Users" value={overview.logged_in_users_today} icon={UserCheck} />
        <KpiCard title="Active Users Now" value={overview.active_users_now} icon={Activity} />
        <KpiCard title="Orders Today" value={overview.orders_today} icon={ShoppingCart} />
        <KpiCard title="Revenue Today" value={`₹${overview.revenue_today}`} icon={DollarSign} />
      </div>

      {/* REVENUE TREND */}
      <Card className="border-gray-200">
        <CardHeader>
          <CardTitle>Revenue Trend (Last Months)</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={320}>
            <LineChart data={revenueTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="revenue"
                stroke="#3b82f6"
                strokeWidth={3}
                dot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* REFUNDS */}
      <Card className="border-gray-200">
        <CardHeader>
          <CardTitle>Refunds Today</CardTitle>
        </CardHeader>
        <CardContent className="text-3xl font-semibold">
          <div className="flex items-center gap-3">
            <RefreshCw className="w-6 h-6 text-red-500" />
            {overview.refunds_today}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

/* ================= KPI CARD ================= */

function KpiCard({
  title,
  value,
  icon: Icon,
}: {
  title: string;
  value: number | string;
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
