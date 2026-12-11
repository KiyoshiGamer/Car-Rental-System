'use client';

import React, { useMemo, useState } from 'react';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  Input,
  Modal,
  Skeleton,
} from '../ui/Primitives';
import { RentalBooking, RentalStatus } from './types';

interface RentalsTableProps {
  rentals: RentalBooking[];
  loading?: boolean;
  onUpdateStatus: (bookingId: string, nextStatus: RentalStatus) => void;
}

const STATUS_BADGE: Record<
  RentalStatus,
  { label: string; variant: 'info' | 'warning' | 'success' | 'danger' }
> = {
  active: { label: 'Active', variant: 'info' },
  pending: { label: 'Pending', variant: 'warning' },
  completed: { label: 'Completed', variant: 'success' },
  overdue: { label: 'Overdue', variant: 'danger' },
};

const FILTER_TABS: Array<{ id: RentalStatus | 'all'; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'active', label: 'Active' },
  { id: 'pending', label: 'Pending' },
  { id: 'overdue', label: 'Overdue' },
  { id: 'completed', label: 'Completed' },
];

export function RentalsTable({
  rentals,
  loading = false,
  onUpdateStatus,
}: RentalsTableProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<RentalStatus | 'all'>('all');
  const [sortBy, setSortBy] = useState<'pickupDate' | 'totalAmount'>(
    'pickupDate'
  );
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [selectedRental, setSelectedRental] = useState<RentalBooking | null>(
    null
  );

  const filteredRentals = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return rentals
      .filter((r) => (statusFilter === 'all' ? true : r.status === statusFilter))
      .filter((r) => {
        if (!query) return true;
        return (
          r.id.toLowerCase().includes(query) ||
          r.customerName.toLowerCase().includes(query) ||
          r.vehicleName.toLowerCase().includes(query) ||
          r.vehiclePlate.toLowerCase().includes(query)
        );
      })
      .sort((a, b) => {
        const cmp =
          sortBy === 'totalAmount'
            ? a.totalAmount - b.totalAmount
            : a.pickupDate.localeCompare(b.pickupDate);
        return sortDir === 'asc' ? cmp : -cmp;
      });
  }, [rentals, searchQuery, statusFilter, sortBy, sortDir]);

  const toggleSort = (field: 'pickupDate' | 'totalAmount') => {
    if (sortBy === field) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(field);
      setSortDir('desc');
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-5 w-44" />
        </CardHeader>
        <CardContent className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <CardHeader className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Recent Rentals
              </h2>
              <p className="text-xs text-slate-500">
                Manage active pickups, pending reservations, and returns
              </p>
            </div>
            <div className="w-full sm:w-64">
              <label htmlFor="rental-search" className="sr-only">
                Search rentals
              </label>
              <Input
                id="rental-search"
                type="search"
                placeholder="Search customer, vehicle, ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <div
            role="tablist"
            aria-label="Filter rentals by status"
            className="flex flex-wrap gap-1.5"
          >
            {FILTER_TABS.map((tab) => {
              const count =
                tab.id === 'all'
                  ? rentals.length
                  : rentals.filter((r) => r.status === tab.id).length;
              const isSelected = statusFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  type="button"
                  aria-selected={isSelected}
                  onClick={() => setStatusFilter(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                    isSelected
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                      isSelected
                        ? 'bg-blue-500 text-white'
                        : 'bg-white text-slate-600'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </CardHeader>

        <div className="overflow-x-auto">
          {filteredRentals.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <p className="text-sm font-medium text-slate-700">
                No rentals found
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Try adjusting your search query or status filter.
              </p>
              {(searchQuery || statusFilter !== 'all') && (
                <Button
                  variant="secondary"
                  size="sm"
                  className="mt-4"
                  onClick={() => {
                    setSearchQuery('');
                    setStatusFilter('all');
                  }}
                >
                  Clear filters
                </Button>
              )}
            </div>
          ) : (
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-3">Booking</th>
                  <th className="px-5 py-3">Customer</th>
                  <th className="px-5 py-3">Vehicle</th>
                  <th className="px-5 py-3">
                    <button
                      type="button"
                      onClick={() => toggleSort('pickupDate')}
                      className="inline-flex items-center gap-1 hover:text-slate-800"
                    >
                      Dates
                      <span aria-hidden="true">
                        {sortBy === 'pickupDate'
                          ? sortDir === 'asc'
                            ? '↑'
                            : '↓'
                          : '↕'}
                      </span>
                    </button>
                  </th>
                  <th className="px-5 py-3">
                    <button
                      type="button"
                      onClick={() => toggleSort('totalAmount')}
                      className="inline-flex items-center gap-1 hover:text-slate-800"
                    >
                      Total
                      <span aria-hidden="true">
                        {sortBy === 'totalAmount'
                          ? sortDir === 'asc'
                            ? '↑'
                            : '↓'
                          : '↕'}
                      </span>
                    </button>
                  </th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredRentals.map((rental) => {
                  const badge = STATUS_BADGE[rental.status];
                  return (
                    <tr
                      key={rental.id}
                      className="transition-colors hover:bg-slate-50/80"
                    >
                      <td className="whitespace-nowrap px-5 py-3.5 font-mono text-xs font-semibold text-slate-700">
                        {rental.id}
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-slate-900">
                          {rental.customerName}
                        </p>
                        <p className="text-xs text-slate-500">
                          {rental.customerEmail}
                        </p>
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="text-slate-900">{rental.vehicleName}</p>
                        <p className="text-xs text-slate-400">
                          {rental.vehiclePlate}
                        </p>
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5 text-xs text-slate-600">
                        {rental.pickupDate} &rarr; {rental.returnDate}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5 font-semibold text-slate-900">
                        ${rental.totalAmount.toLocaleString()}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5">
                        <Badge variant={badge.variant}>{badge.label}</Badge>
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-2">
                          {rental.status === 'pending' ? (
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => onUpdateStatus(rental.id, 'active')}
                            >
                              Dispatch
                            </Button>
                          ) : null}
                          {(rental.status === 'active' ||
                            rental.status === 'overdue') && (
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() =>
                                onUpdateStatus(rental.id, 'completed')
                              }
                            >
                              Mark Returned
                            </Button>
                          )}
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setSelectedRental(rental)}
                          >
                            Details
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </Card>

      <Modal
        open={selectedRental !== null}
        onClose={() => setSelectedRental(null)}
        title={
          selectedRental
            ? `Booking ${selectedRental.id}`
            : 'Booking Details'
        }
        description="Reservation summary and vehicle assignment"
      >
        {selectedRental ? (
          <dl className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <dt className="text-xs text-slate-500">Customer</dt>
              <dd className="mt-0.5 font-medium text-slate-900">
                {selectedRental.customerName}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Email</dt>
              <dd className="mt-0.5 text-slate-700">
                {selectedRental.customerEmail}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Vehicle</dt>
              <dd className="mt-0.5 font-medium text-slate-900">
                {selectedRental.vehicleName} ({selectedRental.vehiclePlate})
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Status</dt>
              <dd className="mt-0.5">
                <Badge variant={STATUS_BADGE[selectedRental.status].variant}>
                  {STATUS_BADGE[selectedRental.status].label}
                </Badge>
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Pickup Date</dt>
              <dd className="mt-0.5 text-slate-700">
                {selectedRental.pickupDate}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Return Date</dt>
              <dd className="mt-0.5 text-slate-700">
                {selectedRental.returnDate}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Daily Rate</dt>
              <dd className="mt-0.5 text-slate-700">
                ${selectedRental.dailyRate}/day
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Total Amount</dt>
              <dd className="mt-0.5 font-semibold text-slate-900">
                ${selectedRental.totalAmount.toLocaleString()}
              </dd>
            </div>
          </dl>
        ) : null}
      </Modal>
    </>
  );
}
