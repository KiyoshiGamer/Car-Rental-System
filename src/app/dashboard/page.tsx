import React from 'react';
import { DashboardShell } from '../../components/dashboard/DashboardShell';

export const metadata = {
  title: 'Dashboard | Car Rental System',
  description: 'Manage car rental bookings, fleet availability, and revenue.',
};

export default function DashboardPage() {
  return <DashboardShell />;
}
