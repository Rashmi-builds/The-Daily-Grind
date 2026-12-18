export type ReservationStatus = 'pending' | 'confirmed' | 'cancelled';

export interface Reservation {
  id: string;
  customer_name: string;
  email: string;
  phone: string;
  booking_date: string;
  booking_time: string;
  guests: number;
  special_requests: string | null;
  status: ReservationStatus;
  created_at: string;
}

export interface ContactMessage {
  id: string;
  visitor_name: string;
  email: string;
  message: string;
  created_at: string;
}

export interface ReservationInput {
  customerName: string;
  email: string;
  phone: string;
  bookingDate: string;
  bookingTime: string;
  guests: number;
  specialRequests: string;
}

export interface ContactMessageInput {
  visitorName: string;
  email: string;
  message: string;
}
