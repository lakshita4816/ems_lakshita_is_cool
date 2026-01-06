import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    logins: [
      { date: 'MOCK-1', count: 999 },
      { date: 'MOCK-2', count: 1 },
    ],
    registrations: [
      { date: 'TEST-A', count: 777 },
      { date: 'TEST-B', count: 0 },
    ],
    passwordChanges: [
      { date: 'NOW', count: 123 },
    ],
    activity: [
      {
        date: 'TODAY',
        event: '🔥 MOCK LOGIN',
        count: 999,
        userType: 'Registered',
        authProvider: 'EMAIL',
        passwordChangedAt: 'RIGHT NOW',
      },
      {
        date: 'TODAY',
        event: '🔥 MOCK REGISTER',
        count: 1,
        userType: 'Guest',
        authProvider: 'GOOGLE',
        passwordChangedAt: 'NEVER',
      },
    ],
  });
}
