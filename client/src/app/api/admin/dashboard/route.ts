import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    kpis: [
      {
        title: '🚨 TEST Visitors Today',
        value: 99999,
        subtext: 'THIS IS MOCK DATA',
        icon: 'Users',
        color: 'text-red-600',
        bgColor: 'bg-red-100',
      },
      {
        title: '🟢 TEST Logged-in Users',
        value: 12345,
        subtext: 'Mock sessions',
        icon: 'UserCheck',
        color: 'text-green-700',
        bgColor: 'bg-green-100',
      },
      {
        title: '🟡 TEST Active Users',
        value: 777,
        subtext: 'Live mock users',
        icon: 'Activity',
        color: 'text-yellow-700',
        bgColor: 'bg-yellow-100',
      },
    ],
    recentActivity: [
      {
        action: '🔥 MOCK EVENT: User hacked dashboard',
        user: 'test.user@mock.com',
        time: 'JUST NOW',
      },
    ],
    profileUpdates: [
      {
        user: 'mock.profile@update.com',
        field: 'Changed EVERYTHING',
        time: 'RIGHT NOW',
      },
    ],
    securitySummary: {
      passwordChangesToday: 999,
      profileUpdatesToday: 888,
      lastSensitiveChange: {
        time: '🚨 NOW',
        description: 'THIS IS MOCK SECURITY DATA',
      },
    },
  });
}
