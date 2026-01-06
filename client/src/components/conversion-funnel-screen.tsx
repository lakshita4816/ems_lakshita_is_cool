'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { ChevronDown } from 'lucide-react';
import { apiGet } from '@/lib/api';

/* ================= TYPES ================= */

interface FunnelStep {
  step: string;
  count: number;
  dropOff: number;
}

interface FunnelResponse {
  success: boolean;
  data: {
    funnel: FunnelStep[];
    overall_conversion: number;
  };
}

/* ================= COMPONENT ================= */

export function ConversionFunnelScreen() {
  const [funnel, setFunnel] = useState<FunnelStep[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadFunnel() {
      try {
        const res = await apiGet<FunnelResponse>(
          '/api/analytics/funnel'
        );

        if (res.success && Array.isArray(res.data.funnel)) {
          setFunnel(res.data.funnel);
        } else {
          setFunnel([]);
        }
      } catch (error) {
        console.error('Failed to load funnel data:', error);
        setFunnel([]);
      } finally {
        setLoading(false);
      }
    }

    loadFunnel();
  }, []);

  if (loading) {
    return (
      <div className="text-sm text-gray-500">
        Loading funnel data…
      </div>
    );
  }

  if (!funnel.length) {
    return (
      <div className="text-sm text-red-600">
        No funnel data available
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card className="border-gray-200">
        <CardHeader>
          <CardTitle>Conversion Funnel Analysis</CardTitle>
          <p className="text-sm text-gray-500 mt-2">
            Track user journey from initial visit to successful payment
          </p>
        </CardHeader>

        <CardContent>
          <div className="max-w-2xl mx-auto">
            <div className="space-y-3">
              {funnel.map((step, index) => {
                const widthPercentage = Math.max(40, 100 - index * 15);

                return (
                  <div key={index} className="flex flex-col items-center">
                    <div
                      className="bg-blue-600 text-white rounded-lg py-6 px-8 shadow-md transition-all hover:scale-105"
                      style={{ width: `${widthPercentage}%` }}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm opacity-90">
                            {step.step}
                          </p>
                          <p className="text-2xl font-semibold mt-1">
                            {step.count.toLocaleString()}
                          </p>
                        </div>

                        {step.dropOff > 0 && (
                          <div className="text-right">
                            <p className="text-xs opacity-75">
                              Drop-off
                            </p>
                            <p className="text-lg font-semibold">
                              -{step.dropOff}%
                            </p>
                          </div>
                        )}
                      </div>
                    </div>

                    {index < funnel.length - 1 && (
                      <ChevronDown className="w-6 h-6 text-gray-400 my-1" />
                    )}
                  </div>
                );
              })}
            </div>

            <p className="text-xs text-gray-500 mt-6 text-center">
              Derived from real user activity events
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
