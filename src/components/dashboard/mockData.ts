import { DashboardData, DateRangeOption } from './types';

const BASE_RENTALS: DashboardData['rentals'] = [
  {
    id: 'CR-1042',
    customerName: 'Elena Vance',
    customerEmail: 'elena.vance@example.com',
    vehicleName: 'Toyota Camry Hybrid',
    vehiclePlate: 'ABC-4821',
    pickupDate: '2026-12-09',
    returnDate: '2026-12-13',
    dailyRate: 68,
    totalAmount: 272,
    status: 'active',
  },
  {
    id: 'CR-1041',
    customerName: 'Marcus Chen',
    customerEmail: 'marcus.chen@example.com',
    vehicleName: 'Tesla Model 3',
    vehiclePlate: 'EVX-9012',
    pickupDate: '2026-12-06',
    returnDate: '2026-12-10',
    dailyRate: 95,
    totalAmount: 380,
    status: 'overdue',
  },
  {
    id: 'CR-1040',
    customerName: 'Sofia Rodriguez',
    customerEmail: 'sofia.r@example.com',
    vehicleName: 'Honda CR-V AWD',
    vehiclePlate: 'KLM-3319',
    pickupDate: '2026-12-12',
    returnDate: '2026-12-16',
    dailyRate: 82,
    totalAmount: 328,
    status: 'pending',
  },
  {
    id: 'CR-1039',
    customerName: 'Liam O’Connor',
    customerEmail: 'liam.oconnor@example.com',
    vehicleName: 'BMW 330i',
    vehiclePlate: 'LUX-7740',
    pickupDate: '2026-12-02',
    returnDate: '2026-12-05',
    dailyRate: 120,
    totalAmount: 360,
    status: 'completed',
  },
  {
    id: 'CR-1038',
    customerName: 'Priya Patel',
    customerEmail: 'priya.patel@example.com',
    vehicleName: 'Hyundai Elantra',
    vehiclePlate: 'CMP-2048',
    pickupDate: '2026-12-10',
    returnDate: '2026-12-14',
    dailyRate: 54,
    totalAmount: 216,
    status: 'active',
  },
  {
    id: 'CR-1037',
    customerName: 'Noah Williams',
    customerEmail: 'noah.w@example.com',
    vehicleName: 'Ford Explorer',
    vehiclePlate: 'SUV-6190',
    pickupDate: '2026-12-01',
    returnDate: '2026-12-04',
    dailyRate: 92,
    totalAmount: 276,
    status: 'completed',
  },
];

const BASE_FLEET: DashboardData['fleet'] = [
  {
    id: 'veh-1',
    name: 'Toyota Camry Hybrid',
    category: 'Sedan',
    plate: 'ABC-4821',
    dailyRate: 68,
    status: 'rented',
    utilizationPercent: 84,
  },
  {
    id: 'veh-2',
    name: 'Tesla Model 3',
    category: 'Electric',
    plate: 'EVX-9012',
    dailyRate: 95,
    status: 'rented',
    utilizationPercent: 91,
  },
  {
    id: 'veh-3',
    name: 'Honda CR-V AWD',
    category: 'SUV',
    plate: 'KLM-3319',
    dailyRate: 82,
    status: 'available',
    utilizationPercent: 76,
  },
  {
    id: 'veh-4',
    name: 'BMW 330i',
    category: 'Luxury',
    plate: 'LUX-7740',
    dailyRate: 120,
    status: 'available',
    utilizationPercent: 68,
  },
  {
    id: 'veh-5',
    name: 'Hyundai Elantra',
    category: 'Compact',
    plate: 'CMP-2048',
    dailyRate: 54,
    status: 'rented',
    utilizationPercent: 88,
  },
  {
    id: 'veh-6',
    name: 'Ford Explorer',
    category: 'SUV',
    plate: 'SUV-6190',
    dailyRate: 92,
    status: 'maintenance',
    utilizationPercent: 62,
  },
];

const SERIES_BY_RANGE: Record<DateRangeOption, DashboardData['revenueSeries']> = {
  '7d': [
    { label: 'Mon', revenue: 1840, bookings: 6 },
    { label: 'Tue', revenue: 2150, bookings: 7 },
    { label: 'Wed', revenue: 1920, bookings: 6 },
    { label: 'Thu', revenue: 2480, bookings: 8 },
    { label: 'Fri', revenue: 3120, bookings: 11 },
    { label: 'Sat', revenue: 3650, bookings: 13 },
    { label: 'Sun', revenue: 2890, bookings: 9 },
  ],
  '30d': [
    { label: 'Wk 1', revenue: 11400, bookings: 38 },
    { label: 'Wk 2', revenue: 13250, bookings: 44 },
    { label: 'Wk 3', revenue: 12800, bookings: 41 },
    { label: 'Wk 4', revenue: 15420, bookings: 52 },
  ],
  '90d': [
    { label: 'Oct', revenue: 44200, bookings: 148 },
    { label: 'Nov', revenue: 48900, bookings: 162 },
    { label: 'Dec', revenue: 52870, bookings: 175 },
  ],
};

const KPI_MULTIPLIER: Record<DateRangeOption, { revenue: string; change: string }> = {
  '7d': { revenue: '$18,050', change: '+9.4%' },
  '30d': { revenue: '$52,870', change: '+14.2%' },
  '90d': { revenue: '$145,970', change: '+18.7%' },
};

export async function fetchDashboardData(
  range: DateRangeOption = '30d',
  options?: { simulateError?: boolean; delayMs?: number }
): Promise<DashboardData> {
  const delayMs = options?.delayMs ?? 350;
  await new Promise((resolve) => setTimeout(resolve, delayMs));

  if (options?.simulateError) {
    throw new Error('Unable to load dashboard metrics. Please check your connection and try again.');
  }

  const activeCount = BASE_RENTALS.filter((r) => r.status === 'active').length;
  const availableFleet = BASE_FLEET.filter((v) => v.status === 'available').length;
  const overdueCount = BASE_RENTALS.filter((r) => r.status === 'overdue').length;

  return {
    kpis: [
      {
        id: 'active-rentals',
        label: 'Active Rentals',
        value: String(activeCount),
        change: '+2 from yesterday',
        trend: 'up',
        helperText: 'Vehicles currently on the road',
      },
      {
        id: 'available-fleet',
        label: 'Available Fleet',
        value: `${availableFleet} / ${BASE_FLEET.length}`,
        change: '1 in maintenance',
        trend: 'neutral',
        helperText: 'Ready for immediate dispatch',
      },
      {
        id: 'total-revenue',
        label: 'Revenue',
        value: KPI_MULTIPLIER[range].revenue,
        change: `${KPI_MULTIPLIER[range].change} vs prior period`,
        trend: 'up',
        helperText: `Gross rental revenue (${range})`,
      },
      {
        id: 'overdue-returns',
        label: 'Overdue Returns',
        value: String(overdueCount),
        change: overdueCount > 0 ? 'Action required' : 'All on schedule',
        trend: overdueCount > 0 ? 'down' : 'up',
        helperText: 'Past scheduled return date',
      },
    ],
    rentals: BASE_RENTALS.map((r) => ({ ...r })),
    fleet: BASE_FLEET.map((v) => ({ ...v })),
    revenueSeries: SERIES_BY_RANGE[range].map((p) => ({ ...p })),
    lastUpdated: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  };
}
