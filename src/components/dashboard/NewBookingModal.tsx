'use client';

import React, { useState } from 'react';
import { Button, Input, Modal, Select } from '../ui/Primitives';
import { FleetVehicle, NewBookingInput } from './types';

interface NewBookingModalProps {
  open: boolean;
  onClose: () => void;
  availableVehicles: FleetVehicle[];
  onCreateBooking: (input: NewBookingInput) => void;
}

export function NewBookingModal({
  open,
  onClose,
  availableVehicles,
  onCreateBooking,
}: NewBookingModalProps) {
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [vehicleId, setVehicleId] = useState(availableVehicles[0]?.id ?? '');
  const [pickupDate, setPickupDate] = useState('2026-12-12');
  const [returnDate, setReturnDate] = useState('2026-12-15');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmedName = customerName.trim();
    const trimmedEmail = customerEmail.trim();
    const selectedVehicleId = vehicleId || availableVehicles[0]?.id || '';

    if (!trimmedName) {
      setError('Customer name is required.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!selectedVehicleId) {
      setError('No available vehicle selected.');
      return;
    }
    if (!pickupDate || !returnDate || returnDate <= pickupDate) {
      setError('Return date must be after the pickup date.');
      return;
    }

    setError(null);
    onCreateBooking({
      customerName: trimmedName,
      customerEmail: trimmedEmail,
      vehicleId: selectedVehicleId,
      pickupDate,
      returnDate,
    });
    setCustomerName('');
    setCustomerEmail('');
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="New Rental Booking"
      description="Create a reservation for an available fleet vehicle."
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {error ? (
          <p
            role="alert"
            className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700"
          >
            {error}
          </p>
        ) : null}

        <div>
          <label
            htmlFor="booking-customer-name"
            className="mb-1 block text-xs font-medium text-slate-700"
          >
            Customer Name
          </label>
          <Input
            id="booking-customer-name"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="e.g. Jordan Taylor"
            required
          />
        </div>

        <div>
          <label
            htmlFor="booking-customer-email"
            className="mb-1 block text-xs font-medium text-slate-700"
          >
            Customer Email
          </label>
          <Input
            id="booking-customer-email"
            type="email"
            value={customerEmail}
            onChange={(e) => setCustomerEmail(e.target.value)}
            placeholder="jordan@example.com"
            required
          />
        </div>

        <div>
          <label
            htmlFor="booking-vehicle"
            className="mb-1 block text-xs font-medium text-slate-700"
          >
            Vehicle
          </label>
          <Select
            id="booking-vehicle"
            value={vehicleId || availableVehicles[0]?.id || ''}
            onChange={(e) => setVehicleId(e.target.value)}
            disabled={availableVehicles.length === 0}
          >
            {availableVehicles.length === 0 ? (
              <option value="">No available vehicles</option>
            ) : (
              availableVehicles.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name} ({v.plate}) — ${v.dailyRate}/day
                </option>
              ))
            )}
          </Select>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="booking-pickup"
              className="mb-1 block text-xs font-medium text-slate-700"
            >
              Pickup Date
            </label>
            <Input
              id="booking-pickup"
              type="date"
              value={pickupDate}
              onChange={(e) => setPickupDate(e.target.value)}
              required
            />
          </div>
          <div>
            <label
              htmlFor="booking-return"
              className="mb-1 block text-xs font-medium text-slate-700"
            >
              Return Date
            </label>
            <Input
              id="booking-return"
              type="date"
              value={returnDate}
              onChange={(e) => setReturnDate(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={availableVehicles.length === 0}>
            Create Booking
          </Button>
        </div>
      </form>
    </Modal>
  );
}
