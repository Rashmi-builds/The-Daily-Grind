import { supabase } from '@/lib/supabase';
import type {
  ContactMessage,
  ContactMessageInput,
  Reservation,
  ReservationInput,
  ReservationStatus,
} from '@/types/database';

export async function submitReservation(input: ReservationInput): Promise<void> {
  const { error } = await supabase.rpc('create_reservation', {
    p_customer_name: input.customerName,
    p_email: input.email,
    p_phone: input.phone,
    p_booking_date: input.bookingDate,
    p_booking_time: input.bookingTime,
    p_guests: input.guests,
    p_special_requests: input.specialRequests || null,
  });

  if (error) {
    console.error('Reservation submission failed', error);
    throw new Error('Could not save your reservation request.');
  }
}

export async function submitContactMessage(input: ContactMessageInput): Promise<void> {
  const { error } = await supabase.rpc('create_contact_message', {
    p_visitor_name: input.visitorName,
    p_email: input.email,
    p_message: input.message,
  });

  if (error) {
    console.error('Contact message submission failed', error);
    throw new Error('Could not save your message.');
  }
}

export async function checkIsAdmin(): Promise<boolean> {
  const { data, error } = await supabase.rpc('is_admin');

  if (error) {
    console.error('Admin access check failed', error);
    throw new Error('Could not verify admin access.');
  }

  return data === true;
}

export async function loadAdminData(): Promise<{
  reservations: Reservation[];
  messages: ContactMessage[];
}> {
  const [reservationsResponse, messagesResponse] = await Promise.all([
    supabase.from('reservations').select('*').order('created_at', { ascending: false }),
    supabase.from('contact_messages').select('*').order('created_at', { ascending: false }),
  ]);

  if (reservationsResponse.error || messagesResponse.error) {
    console.error('Admin data loading failed', {
      reservationsError: reservationsResponse.error,
      messagesError: messagesResponse.error,
    });
    throw new Error('Could not load the admin dashboard.');
  }

  return {
    reservations: (reservationsResponse.data ?? []) as Reservation[],
    messages: (messagesResponse.data ?? []) as ContactMessage[],
  };
}

export async function updateReservationStatus(
  id: string,
  status: Exclude<ReservationStatus, 'pending'>,
): Promise<void> {
  const { error } = await supabase
    .from('reservations')
    .update({ status })
    .eq('id', id);

  if (error) {
    console.error('Reservation status update failed', error);
    throw new Error('Could not update the reservation.');
  }
}
