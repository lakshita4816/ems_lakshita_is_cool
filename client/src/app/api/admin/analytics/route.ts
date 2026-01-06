import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    kpisRow1: [],
    kpisRow2: [],
    signupMethods: [
      { name: 'EMAIL (MOCK)', value: 900, color: '#ff0000' },
      { name: 'GOOGLE (MOCK)', value: 100, color: '#000000' },
    ],
    topCertifications: [
      { name: '🔥 FAKE CERT A', sales: 999 },
      { name: '🔥 FAKE CERT B', sales: 888 },
    ],
    revenueTrend: [
      { month: 'JAN', revenue: 1 },
      { month: 'FEB', revenue: 10000 },
      { month: 'MAR', revenue: 500 },
      { month: 'APR', revenue: 99999 },
      { month: 'MAY', revenue: 42 },
    ],
  });
}
