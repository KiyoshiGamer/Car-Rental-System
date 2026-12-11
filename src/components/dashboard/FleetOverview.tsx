'use client';

import React, { useState } from 'react';
import {
  Badge,
  Card,
  CardContent,
  CardHeader,
  Skeleton,
} from '../ui/Primitives';
import { FleetVehicle, VehicleStatus } from './types';

interface FleetOverviewProps {
  fleet: FleetVehicle[];
  loading?: boolean;
  onToggleVehicleStatus?: (vehicleId: string, nextStatus: VehicleStatus) => void;
}

const STATUS_BADGE: Record<
  VehicleStatus,
  { label: string; variant: 'success' | 'info' | 'warning' }
> = {
  available: { label: 'Available', variant: 'success' },
  rented: { label: 'Rented', variant: 'info' },
  maintenance: { label: 'Maintenance', variant: 'warning' },
};

const NEXT_STATUS: Record<VehicleStatus, VehicleStatus> = {
  available: 'maintenance',
  maintenance: 'available',
  rented: 'rented',
};

export function FleetOverview({
  fleet,
  loading = false,
  onToggleVehicleStatus,
}: FleetOverviewProps) {
  const [statusFilter, setStatusFilter] = useState<VehicleStatus | 'all'>('all');

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-5 w-36" />
        </CardHeader>
        <CardContent className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </CardContent>
      </Card>
    );
  }

  const visibleFleet =
    statusFilter === 'all'
      ? fleet
      : fleet.filter((vehicle) => vehicle.status === statusFilter);

  return (
    <Card>
      <CardHeader className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Fleet Status</h2>
          <p className="text-xs text-slate-500">
            Vehicle availability and utilization
          </p>
        </div>
        <div
          role="group"
          aria-label="Filter fleet by status"
          className="flex flex-wrap gap-1"
        >
          {(['all', 'available', 'rented', 'maintenance'] as const).map(
            (status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                aria-pressed={statusFilter === status}
                className={`rounded-md px-2.5 py-1 text-xs font-medium capitalize transition-colors ${
                  statusFilter === status
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {status}
              </button>
            )
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {visibleFleet.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">
            No vehicles match this status filter.
          </p>
        ) : (
          visibleFleet.map((vehicle) => {
            const badge = STATUS_BADGE[vehicle.status];
            const canToggle = vehicle.status !== 'rented' && onToggleVehicleStatus;
            return (
              <div
                key={vehicle.id}
                className="flex items-center justify-between gap-3 rounded-lg border border-slate-100 p-3 hover:bg-slate-50"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="truncate text-sm font-medium text-slate-900">
                      {vehicle.name}
                    </p>
                    <span className="text-xs text-slate-400">
                      {vehicle.plate}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {vehicle.category} &middot; ${vehicle.dailyRate}/day &middot;{' '}
                    {vehicle.utilizationPercent}% utilization
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={badge.variant}>{badge.label}</Badge>
                  {canToggle ? (
                    <button
                      type="button"
                      onClick={() =>
                        onToggleVehicleStatus(
                          vehicle.id,
                          NEXT_STATUS[vehicle.status]
                        )
                      }
                      className="rounded-md border border-slate-200 px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                    >
                      {vehicle.status === 'available'
                        ? 'Set Maint.'
                        : 'Mark Ready'}
                    </button>
                  ) : null}
                </div>
              </div>
            );
          })
        )}
      </CardContent>
    </Card>
  );
}
