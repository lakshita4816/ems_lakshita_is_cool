// src/lib/types.ts

export interface KPI {
  title: string
  value: number | string
  subtext: string
}

export interface RevenueTrendPoint {
  month: string
  revenue: number
}

export interface SignupMethod {
  name: 'Email' | 'Google'
  value: number
}

export interface CertificationSales {
  name: string
  sales: number
}

export interface ActivityRow {
  date: string
  event: string
  count: number
  userType: 'Guest' | 'Registered'
  authProvider: 'EMAIL' | 'GOOGLE'
  passwordChangedAt: string
}

export interface FunnelStep {
  step: string
  count: number
  dropOff: number
}
