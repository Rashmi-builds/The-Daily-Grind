import { FormEvent, useState } from 'react';
import { CheckCircle2, Send } from 'lucide-react';
import { submitContactMessage, submitReservation } from '@/lib/cafeApi';

type FormMode = 'reservation' | 'message';
type SubmissionState = 'idle' | 'submitting' | 'success' | 'error';

const inputClassName =
  'w-full rounded-xl border border-stone-700 bg-stone-800/70 px-4 py-3 text-amber-50 placeholder:text-stone-500 focus:border-amber-500 focus:outline-none';

function todayString(): string {
  const date = new Date();
  const offset = date.getTimezoneOffset();
  const localDate = new Date(date.getTime() - offset * 60 * 1000);
  return localDate.toISOString().slice(0, 10);
}

export default function ContactReservationForms() {
  const [mode, setMode] = useState<FormMode>('reservation');
  const [status, setStatus] = useState<SubmissionState>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [reservation, setReservation] = useState({
    customerName: '',
    email: '',
    phone: '',
    bookingDate: '',
    bookingTime: '',
    guests: '2',
    specialRequests: '',
  });
  const [message, setMessage] = useState({
    visitorName: '',
    email: '',
    message: '',
  });

  function switchMode(nextMode: FormMode): void {
    setMode(nextMode);
    setStatus('idle');
    setErrorMessage('');
  }

  async function handleReservationSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setStatus('submitting');
    setErrorMessage('');

    try {
      await submitReservation({
        customerName: reservation.customerName,
        email: reservation.email,
        phone: reservation.phone,
        bookingDate: reservation.bookingDate,
        bookingTime: reservation.bookingTime,
        guests: Number(reservation.guests),
        specialRequests: reservation.specialRequests,
      });
      setStatus('success');
    } catch (error) {
      setStatus('error');
      setErrorMessage(error instanceof Error ? error.message : 'Could not save your request.');
    }
  }

  async function handleMessageSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setStatus('submitting');
    setErrorMessage('');

    try {
      await submitContactMessage(message);
      setStatus('success');
    } catch (error) {
      setStatus('error');
      setErrorMessage(error instanceof Error ? error.message : 'Could not save your message.');
    }
  }

  if (status === 'success') {
    return (
      <div className="flex h-full min-h-[420px] flex-col items-center justify-center text-center">
        <CheckCircle2 className="mb-4 h-14 w-14 text-amber-400" />
        <p className="font-serif text-2xl font-semibold text-amber-50">
          {mode === 'reservation' ? 'Request received' : 'Message received'}
        </p>
        <p className="mt-2 max-w-xs text-sm leading-relaxed text-stone-400">
          {mode === 'reservation'
            ? "We'll review your booking request and get back to you soon."
            : "Thanks for reaching out. We'll reply as soon as possible."}
        </p>
        <button
          type="button"
          onClick={() => setStatus('idle')}
          className="mt-6 rounded-full border border-amber-500 px-5 py-2 text-sm font-semibold text-amber-400 transition-colors hover:bg-amber-500 hover:text-stone-950"
        >
          Send another {mode === 'reservation' ? 'request' : 'message'}
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex rounded-xl bg-stone-800/70 p-1">
        <button
          type="button"
          onClick={() => switchMode('reservation')}
          className={`flex-1 rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
            mode === 'reservation' ? 'bg-amber-500 text-stone-950' : 'text-stone-400 hover:text-amber-50'
          }`}
        >
          Reserve a table
        </button>
        <button
          type="button"
          onClick={() => switchMode('message')}
          className={`flex-1 rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
            mode === 'message' ? 'bg-amber-500 text-stone-950' : 'text-stone-400 hover:text-amber-50'
          }`}
        >
          Send a message
        </button>
      </div>

      {mode === 'reservation' ? (
        <form onSubmit={handleReservationSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <input
              type="text"
              required
              minLength={2}
              maxLength={100}
              value={reservation.customerName}
              onChange={(event) => setReservation({ ...reservation, customerName: event.target.value })}
              placeholder="Your name"
              className={inputClassName}
            />
            <input
              type="tel"
              required
              value={reservation.phone}
              onChange={(event) => setReservation({ ...reservation, phone: event.target.value })}
              placeholder="Phone number"
              className={inputClassName}
            />
          </div>
          <input
            type="email"
            required
            value={reservation.email}
            onChange={(event) => setReservation({ ...reservation, email: event.target.value })}
            placeholder="Email address"
            className={inputClassName}
          />
          <div className="grid gap-4 sm:grid-cols-3">
            <input
              type="date"
              required
              min={todayString()}
              value={reservation.bookingDate}
              onChange={(event) => setReservation({ ...reservation, bookingDate: event.target.value })}
              className={inputClassName}
            />
            <input
              type="time"
              required
              value={reservation.bookingTime}
              onChange={(event) => setReservation({ ...reservation, bookingTime: event.target.value })}
              className={inputClassName}
            />
            <input
              type="number"
              required
              min={1}
              max={20}
              value={reservation.guests}
              onChange={(event) => setReservation({ ...reservation, guests: event.target.value })}
              placeholder="Guests"
              className={inputClassName}
            />
          </div>
          <textarea
            rows={3}
            maxLength={1000}
            value={reservation.specialRequests}
            onChange={(event) => setReservation({ ...reservation, specialRequests: event.target.value })}
            placeholder="Special requests (optional)"
            className={`${inputClassName} resize-none`}
          />
          <button
            type="submit"
            disabled={status === 'submitting'}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500 py-3.5 font-semibold text-stone-950 transition-all hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {status === 'submitting' ? 'Sending request...' : 'Send booking request'}
            <Send className="h-4 w-4" />
          </button>
        </form>
      ) : (
        <form onSubmit={handleMessageSubmit} className="space-y-5">
          <input
            type="text"
            required
            minLength={2}
            maxLength={100}
            value={message.visitorName}
            onChange={(event) => setMessage({ ...message, visitorName: event.target.value })}
            placeholder="Your name"
            className={inputClassName}
          />
          <input
            type="email"
            required
            value={message.email}
            onChange={(event) => setMessage({ ...message, email: event.target.value })}
            placeholder="Your email"
            className={inputClassName}
          />
          <textarea
            required
            minLength={1}
            maxLength={4000}
            rows={7}
            value={message.message}
            onChange={(event) => setMessage({ ...message, message: event.target.value })}
            placeholder="How can we help?"
            className={`${inputClassName} resize-none`}
          />
          <button
            type="submit"
            disabled={status === 'submitting'}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500 py-3.5 font-semibold text-stone-950 transition-all hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {status === 'submitting' ? 'Sending message...' : 'Send message'}
            <Send className="h-4 w-4" />
          </button>
        </form>
      )}

      {status === 'error' && (
        <p role="alert" className="mt-4 text-center text-sm text-red-300">
          {errorMessage}
        </p>
      )}
    </div>
  );
}
