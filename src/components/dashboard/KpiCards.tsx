'use client';

import React from 'react';
import { Card, CardContent, Skeleton } from '../ui/Primitives';
import { KpiMetric } from './types';

interface KpiCardsProps {
  metrics: KpiMetric[];
  loading?: boolean;
}

const TREND_COLOR: Record<KpiMetric['trend'], string> = {
  up: 'text-emerald-600',
  down: 'text-rose-600',
  neutral: 'text-slate-500',
};

export function KpiCards({ metrics, loading = false }: KpiCardsProps) {
  if (loading) {
    return (
      <section aria-label="Key metrics loading" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Card key={index}>
            <CardContent className="space-y-3">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-8 w-20" />
              <Skeleton className="h-3 w-36" />
            </CardContent>
          </Card>
        ))}
      </section>
    );
  }

  return (
    <section
      aria-label="Key performance metrics"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {metrics.map((metric) => (
        <Card key={metric.id}>
          <CardContent>
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
              {metric.label}
            </p>
            <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
              {metric.value}
            </p>
            <div className="mt-2 flex items-center justify-between gap-2 text-xs">
              <span className={`font-medium ${TREND_COLOR[metric.trend]}`}>
                {metric.change}
              </span>
              <span className="truncate text-slate-400">{metric.helperText}</span>
            </div>
          </CardContent>
        </Card>
      ))}
    </section>
  );
}
