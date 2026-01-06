import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json([
    { step: '🚀 VISITORS', count: 100000, dropOff: 0 },
    { step: '❌ REGISTERED', count: 10, dropOff: 99 },
    { step: '🛒 CART', count: 5, dropOff: 50 },
    { step: '💳 PAYMENT', count: 1, dropOff: 80 },
  ]);
}
