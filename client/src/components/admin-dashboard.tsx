"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { apiGet } from "@/lib/api";

/**
 * Matches EXACT backend response from:
 * GET /api/analytics/overview
 */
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

export function AdminDashboard() {
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] =
    useState<OverviewResponse["data"] | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        const res = await apiGet<OverviewResponse>(
          "/api/analytics/overview"
        );

        if (res.success) {
          setOverview(res.data);
        } else {
          setOverview(null);
        }
      } catch (error) {
        console.error("Failed to load overview analytics:", error);
        setOverview(null);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  if (loading) {
    return <div className="p-6 text-sm text-gray-500">Loading dashboard…</div>;
  }

  if (!overview) {
    return (
      <div className="p-6 text-sm text-red-600">
        Failed to load dashboard data
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Visitors Today</CardTitle>
        </CardHeader>
        <CardContent className="text-2xl font-semibold">
          {overview.visitors_today}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Logged-in Users</CardTitle>
        </CardHeader>
        <CardContent className="text-2xl font-semibold">
          {overview.logged_in_users_today}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Active Users Now</CardTitle>
        </CardHeader>
        <CardContent className="text-2xl font-semibold">
          {overview.active_users_now}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Revenue Today</CardTitle>
        </CardHeader>
        <CardContent className="text-2xl font-semibold">
          ₹{overview.revenue_today}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Orders Today</CardTitle>
        </CardHeader>
        <CardContent className="text-2xl font-semibold">
          {overview.orders_today}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Refunds Today</CardTitle>
        </CardHeader>
        <CardContent className="text-2xl font-semibold">
          {overview.refunds_today}
        </CardContent>
      </Card>
    </div>
  );
}
