'use client';

import React from 'react';
import { Card, CardContent, CardHeader, Skeleton } from '../ui/Primitives';
import { RevenuePoint } from './types';

interface RevenueChartProps {
  data: RevenuePoint[];
  loading?: boolean;
}

export function RevenueChart({ data, loading = false }: RevenueChartProps) {
  if (loading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-5 w-40" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-44 w-full" />
        </CardContent>
      </Card>
    );
  }

  const maxRevenue = Math.max(...data.map((d) => d.revenue), 1);

  return (
    <Card>
      <CardHeader>
        <h2 className="text-base font-semibold text-slate-900">
          Revenue Overview
        </h2>
        <p className="text-xs text-slate-500">
          Rental revenue and booking volume
        </p>
      </CardHeader>
      <CardContent>
        {data.length === 0 ? (
          <p className="py-12 text-center text-sm text-slate-500">
            No revenue data available for this period.
          </p>
        ) : (
          <div
            className="flex h-48 items-end gap-3 pt-4"
            role="img"
            aria-label="Revenue bar chart"
          >
            {data.map((point) => {
              const heightPercent = Math.max(
                Math.round((point.revenue / maxRevenue) * 100),
                8
              );
              return (
                <div
                  key={point.label}
                  className="flex flex-1 flex-col items-center gap-2"
                >
                  <span className="text-[11px] font-medium text-slate-600">
                    ${(point.revenue / 1000).toFixed(1)}k
                  </span>
                  <div className="flex h-32 w-full items-end justify-center rounded-md bg-slate-50 p-1">
                    <div
                      className="w-full max-w-10 rounded-md bg-blue-600 transition-all duration-300"
                      style={{ height: `${heightPercent}%` }}
                      title={`${point.label}: $${point.revenue.toLocaleString()} (${point.bookings} bookings)`}
                    />
                  </div>
                  <div className="text-center">
                    <p className="text-xs font-medium text-slate-700">
                      {point.label}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {point.bookings} trips
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
