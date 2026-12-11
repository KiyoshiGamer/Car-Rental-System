export type RentalStatus = 'active' | 'pending' | 'completed' | 'overdue';

export type VehicleStatus = 'available' | 'rented' | 'maintenance';

export type DateRangeOption = '7d' | '30d' | '90d';

export interface KpiMetric {
  id: string;
  label: string;
  value: string;
  change: string;
  trend: 'up' | 'down' | 'neutral';
  helperText: string;
}

export interface RentalBooking {
  id: string;
  customerName: string;
  customerEmail: string;
  vehicleName: string;
  vehiclePlate: string;
  pickupDate: string; // ISO date YYYY-MM-DD
  returnDate: string; // ISO date YYYY-MM-DD
  dailyRate: number;
  totalAmount: number;
  status: RentalStatus;
}

export interface FleetVehicle {
  id: string;
  name: string;
  category: 'Sedan' | 'SUV' | 'Electric' | 'Luxury' | 'Compact';
  plate: string;
  dailyRate: number;
  status: VehicleStatus;
  utilizationPercent: number;
}

export interface RevenuePoint {
  label: string;
  revenue: number;
  bookings: number;
}

export interface DashboardData {
  kpis: KpiMetric[];
  rentals: RentalBooking[];
  fleet: FleetVehicle[];
  revenueSeries: RevenuePoint[];
  lastUpdated: string;
}

export interface NewBookingInput {
  customerName: string;
  customerEmail: string;
  vehicleId: string;
  pickupDate: string;
  returnDate: string;
}
