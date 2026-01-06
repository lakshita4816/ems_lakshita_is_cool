'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import {
  Play,
  Map,
  MousePointerClick,
  Info,
  ExternalLink,
} from 'lucide-react';
import { apiGet } from '@/lib/api';

interface UXSummary {
  avgSessionDuration: string;
  bounceRate: string;
  pagesPerSession: string;

  healthScore: {
    engagement: number;
    performance: number;
    satisfaction: number;
    mobileExperience: number;
  };
}

export function UXInsightsScreen() {
  const [summary, setSummary] = useState<UXSummary | null>(null);

  useEffect(() => {
    apiGet<UXSummary>('/analytics/ux-summary')
      .then(setSummary)
      .catch(console.error);
  }, []);

  if (!summary) {
    return <div className="text-sm text-gray-500">Loading UX insights...</div>;
  }

  return (
    <div className="space-y-6">
      <Card className="border-gray-200">
        <CardHeader>
          <CardTitle>UX Behavior Analytics</CardTitle>
          <p className="text-sm text-gray-500 mt-2">
            Access detailed user experience insights and session recordings
          </p>
        </CardHeader>

        <CardContent>
          {/* Action Buttons */}
          <div className="grid grid-cols-3 gap-6 mb-8">
            <ActionCard
              title="View Session Replays"
              description="Watch recorded user sessions and interactions"
              icon={<Play className="w-8 h-8" />}
              gradient="from-blue-500 to-blue-600"
            />
            <ActionCard
              title="View Heatmaps"
              description="Visualize where users click, scroll, and hover"
              icon={<Map className="w-8 h-8" />}
              gradient="from-purple-500 to-purple-600"
            />
            <ActionCard
              title="View Click Rage Reports"
              description="Identify frustration points and UI issues"
              icon={<MousePointerClick className="w-8 h-8" />}
              gradient="from-orange-500 to-orange-600"
            />
          </div>

          {/* Info Box */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
            <div className="flex gap-4">
              <div className="bg-blue-500 text-white p-2 rounded-lg">
                <Info className="w-5 h-5" />
              </div>
              <div className="space-y-3">
                <div>
                  <h4 className="text-sm font-semibold mb-1">
                    External UX Analytics Platform
                  </h4>
                  <p className="text-sm text-gray-700">
                    Detailed UX behavior is handled externally via{' '}
                    <span className="font-medium text-blue-600">
                      Microsoft Clarity
                    </span>
                  </p>
                </div>
                <div>
                  <h4 className="text-sm font-semibold mb-1">
                    Privacy & Data Storage
                  </h4>
                  <p className="text-sm text-gray-700">
                    Raw session replays are not stored in the database. All
                    recordings are processed and stored securely by Microsoft
                    Clarity in compliance with GDPR and privacy regulations.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Summary Metrics */}
      <div className="grid grid-cols-3 gap-4">
        <MetricCard
          title="Avg. Session Duration"
          value={summary.avgSessionDuration}
          color="text-blue-600"
        />
        <MetricCard
          title="Bounce Rate"
          value={summary.bounceRate}
          color="text-orange-600"
        />
        <MetricCard
          title="Pages per Session"
          value={summary.pagesPerSession}
          color="text-purple-600"
        />
      </div>

      {/* UX Health Score */}
      <Card className="border-gray-200">
        <CardHeader>
          <CardTitle className="text-base">UX Health Score</CardTitle>
        </CardHeader>
        <CardContent>
          <Progress
            label="User Engagement"
            value={summary.healthScore.engagement}
            color="bg-green-500"
          />
          <Progress
            label="Page Load Performance"
            value={summary.healthScore.performance}
            color="bg-blue-500"
          />
          <Progress
            label="User Satisfaction"
            value={summary.healthScore.satisfaction}
            color="bg-purple-500"
          />
          <Progress
            label="Mobile Experience"
            value={summary.healthScore.mobileExperience}
            color="bg-orange-500"
          />
        </CardContent>
      </Card>
    </div>
  );
}

/* ---------- Helper Components ---------- */

function ActionCard({
  title,
  description,
  icon,
  gradient,
}: {
  title: string;
  description: string;
  icon: React.ReactNode;
  gradient: string;
}) {
  return (
    <button
      className={`group relative bg-gradient-to-br ${gradient} text-white rounded-xl p-8 hover:shadow-xl transition-all`}
    >
      <div className="flex flex-col items-center text-center">
        <div className="bg-white/20 p-4 rounded-full mb-4 group-hover:scale-110 transition-transform">
          {icon}
        </div>
        <h3 className="text-xl font-semibold mb-2">{title}</h3>
        <p className="text-sm opacity-90">{description}</p>
        <ExternalLink className="w-4 h-4 absolute top-4 right-4 opacity-60" />
      </div>
    </button>
  );
}

function MetricCard({
  title,
  value,
  color,
}: {
  title: string;
  value: string;
  color: string;
}) {
  return (
    <Card className="border-gray-200">
      <CardContent className="pt-6 text-center">
        <p className="text-sm text-gray-600 mb-2">{title}</p>
        <p className={`text-3xl font-semibold ${color}`}>{value}</p>
      </CardContent>
    </Card>
  );
}

function Progress({
  label,
  value,
  color,
}: {
  label: string;
  value: number;
  color: string;
}) {
  return (
    <div className="space-y-2 mb-4">
      <div className="flex justify-between items-center">
        <span className="text-sm text-gray-600">{label}</span>
        <span className="text-sm font-medium">{value}%</span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2">
        <div
          className={`${color} h-2 rounded-full`}
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}
