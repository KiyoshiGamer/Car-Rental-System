'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, Button, Select } from '../ui/Primitives';
import { FleetOverview } from './FleetOverview';
import { KpiCards } from './KpiCards';
import { NewBookingModal } from './NewBookingModal';
import { RentalsTable } from './RentalsTable';
import { RevenueChart } from './RevenueChart';
import { fetchDashboardData } from './mockData';
import {
  DashboardData,
  DateRangeOption,
  NewBookingInput,
  RentalBooking,
  RentalStatus,
  VehicleStatus,
} from './types';

function calculateDays(pickupDate: string, returnDate: string): number {
  const start = new Date(pickupDate);
  const end = new Date(returnDate);
  const diffMs = end.getTime() - start.getTime();
  const days = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  return Number.isFinite(days) && days > 0 ? days : 1;
}

export function DashboardShell() {
  const [dateRange, setDateRange] = useState<DateRangeOption>('30d');
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);

  const loadData = useCallback(
    async (range: DateRangeOption, simulateError = false) => {
      setLoading(true);
      setError(null);
      try {
        const result = await fetchDashboardData(range, { simulateError });
        setData(result);
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : 'An unexpected error occurred while loading the dashboard.';
        setError(message);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    void loadData(dateRange);
  }, [dateRange, loadData]);

  const availableVehicles = useMemo(
    () => (data?.fleet ?? []).filter((v) => v.status === 'available'),
    [data]
  );

  const handleUpdateRentalStatus = useCallback(
    (bookingId: string, nextStatus: RentalStatus) => {
      setData((prev) => {
        if (!prev) return prev;
        const updatedRentals = prev.rentals.map((r) =>
          r.id === bookingId ? { ...r, status: nextStatus } : r
        );
        const activeCount = updatedRentals.filter(
          (r) => r.status === 'active'
        ).length;
        const overdueCount = updatedRentals.filter(
          (r) => r.status === 'overdue'
        ).length;

        const updatedKpis = prev.kpis.map((kpi) => {
          if (kpi.id === 'active-rentals') {
            return { ...kpi, value: String(activeCount) };
          }
          if (kpi.id === 'overdue-returns') {
            return {
              ...kpi,
              value: String(overdueCount),
              change: overdueCount > 0 ? 'Action required' : 'All on schedule',
              trend: overdueCount > 0 ? ('down' as const) : ('up' as const),
            };
          }
          return kpi;
        });

        return {
          ...prev,
          rentals: updatedRentals,
          kpis: updatedKpis,
        };
      });
      setStatusMessage(`Booking ${bookingId} updated to ${nextStatus}.`);
    },
    []
  );

  const handleToggleVehicleStatus = useCallback(
    (vehicleId: string, nextStatus: VehicleStatus) => {
      setData((prev) => {
        if (!prev) return prev;
        const updatedFleet = prev.fleet.map((v) =>
          v.id === vehicleId ? { ...v, status: nextStatus } : v
        );
        const availableCount = updatedFleet.filter(
          (v) => v.status === 'available'
        ).length;
        const maintenanceCount = updatedFleet.filter(
          (v) => v.status === 'maintenance'
        ).length;

        const updatedKpis = prev.kpis.map((kpi) =>
          kpi.id === 'available-fleet'
            ? {
                ...kpi,
                value: `${availableCount} / ${updatedFleet.length}`,
                change: `${maintenanceCount} in maintenance`,
              }
            : kpi
        );

        return {
          ...prev,
          fleet: updatedFleet,
          kpis: updatedKpis,
        };
      });
      setStatusMessage(`Vehicle status updated to ${nextStatus}.`);
    },
    []
  );

  const handleCreateBooking = useCallback((input: NewBookingInput) => {
    setData((prev) => {
      if (!prev) return prev;
      const vehicle = prev.fleet.find((v) => v.id === input.vehicleId);
      if (!vehicle) return prev;

      const days = calculateDays(input.pickupDate, input.returnDate);
      const nextId = `CR-${1043 + prev.rentals.length}`;
      const newRental: RentalBooking = {
        id: nextId,
        customerName: input.customerName,
        customerEmail: input.customerEmail,
        vehicleName: vehicle.name,
        vehiclePlate: vehicle.plate,
        pickupDate: input.pickupDate,
        returnDate: input.returnDate,
        dailyRate: vehicle.dailyRate,
        totalAmount: vehicle.dailyRate * days,
        status: 'pending',
      };

      return {
        ...prev,
        rentals: [newRental, ...prev.rentals],
      };
    });
    setStatusMessage(`New booking created for ${input.customerName}.`);
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Car Rental Dashboard
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Monitor fleet utilization, active bookings, and revenue
              {data?.lastUpdated ? ` · Updated ${data.lastUpdated}` : ''}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="w-36">
              <label htmlFor="date-range-select" className="sr-only">
                Date range
              </label>
              <Select
                id="date-range-select"
                value={dateRange}
                onChange={(e) =>
                  setDateRange(e.target.value as DateRangeOption)
                }
                disabled={loading}
              >
                <option value="7d">Last 7 days</option>
                <option value="30d">Last 30 days</option>
                <option value="90d">Last 90 days</option>
              </Select>
            </div>

            <Button
              variant="secondary"
              onClick={() => void loadData(dateRange)}
              disabled={loading}
            >
              {loading ? 'Refreshing...' : 'Refresh'}
            </Button>

            <Button
              variant="primary"
              onClick={() => setIsBookingModalOpen(true)}
              disabled={loading || Boolean(error)}
            >
              + New Booking
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        {statusMessage ? (
          <Alert
            variant="success"
            title="Update applied"
            action={
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setStatusMessage(null)}
              >
                Dismiss
              </Button>
            }
          >
            {statusMessage}
          </Alert>
        ) : null}

        {error ? (
          <Alert
            variant="danger"
            title="Failed to load dashboard"
            action={
              <Button
                variant="danger"
                size="sm"
                onClick={() => void loadData(dateRange)}
              >
                Retry
              </Button>
            }
          >
            {error}
          </Alert>
        ) : null}

        <KpiCards metrics={data?.kpis ?? []} loading={loading} />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <RevenueChart
              data={data?.revenueSeries ?? []}
              loading={loading}
            />
          </div>
          <div className="lg:col-span-7">
            <FleetOverview
              fleet={data?.fleet ?? []}
              loading={loading}
              onToggleVehicleStatus={handleToggleVehicleStatus}
            />
          </div>
        </div>

        <RentalsTable
          rentals={data?.rentals ?? []}
          loading={loading}
          onUpdateStatus={handleUpdateRentalStatus}
        />
      </main>

      <NewBookingModal
        open={isBookingModalOpen}
        onClose={() => setIsBookingModalOpen(false)}
        availableVehicles={availableVehicles}
        onCreateBooking={handleCreateBooking}
      />
    </div>
  );
}
