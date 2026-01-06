import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    avgSessionDuration: '99m 99s',
    bounceRate: '99.9%',
    pagesPerSession: '0.1',
    healthScore: {
      engagement: 1,
      performance: 100,
      satisfaction: 0,
      mobileExperience: 42,
    },
  });
}
