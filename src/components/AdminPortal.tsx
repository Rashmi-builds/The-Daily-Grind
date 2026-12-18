import { FormEvent, useEffect, useMemo, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { ArrowLeft, CheckCircle2, Coffee, LogOut, RefreshCw, XCircle } from 'lucide-react';
import { checkIsAdmin, loadAdminData, updateReservationStatus } from '@/lib/cafeApi';
import { supabase } from '@/lib/supabase';
import type { ContactMessage, Reservation, ReservationStatus } from '@/types/database';

const ADMIN_EMAIL = 'hello.buildspace@gmail.com';

type AuthMode = 'login' | 'signup';
type DashboardStatus = 'idle' | 'loading' | 'ready' | 'error';

function formatDate(value: string): string {
  return new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
  }).format(new Date(`${value}T00:00:00`));
}

function formatTime(value: string): string {
  return value.slice(0, 5);
}

function statusLabel(status: ReservationStatus): string {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

function statusClassName(status: ReservationStatus): string {
  if (status === 'confirmed') return 'bg-emerald-500/15 text-emerald-300';
  if (status === 'cancelled') return 'bg-red-500/15 text-red-300';
  return 'bg-amber-500/15 text-amber-300';
}

function AuthScreen({ onAuthenticated }: { onAuthenticated: (session: Session) => void }) {
  const [mode, setMode] = useState<AuthMode>('login');
  const [email, setEmail] = useState(ADMIN_EMAIL);
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [notice, setNotice] = useState('');

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setBusy(true);
    setErrorMessage('');
    setNotice('');

    if (email.trim().toLowerCase() !== ADMIN_EMAIL) {
      setErrorMessage('This email is not approved for the admin dashboard.');
      setBusy(false);
      return;
    }

    const result =
      mode === 'login'
        ? await supabase.auth.signInWithPassword({ email: email.trim(), password })
        : await supabase.auth.signUp({ email: email.trim(), password });

    if (result.error) {
      console.error('Admin authentication failed', result.error);
      setErrorMessage('Authentication could not be completed. Check your details and try again.');
      setBusy(false);
      return;
    }

    if (mode === 'signup' && !result.data.session) {
      setNotice('Your account was created. Sign in to open the dashboard.');
      setMode('login');
      setPassword('');
      setBusy(false);
      return;
    }

    if (result.data.session) {
      onAuthenticated(result.data.session);
    }
    setBusy(false);
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-stone-950 px-5 py-12">
      <div className="w-full max-w-md rounded-3xl border border-stone-800 bg-stone-900 p-8 shadow-2xl shadow-black/20 sm:p-10">
        <a href="/" className="mb-10 flex items-center gap-2 text-amber-50">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-amber-500 text-stone-950">
            <Coffee className="h-5 w-5" />
          </span>
          <span className="font-serif text-lg font-semibold">The Daily Grind</span>
        </a>
        <p className="text-sm font-semibold uppercase tracking-[0.25em] text-amber-500">Private area</p>
        <h1 className="mt-3 font-serif text-4xl font-bold text-amber-50">Admin dashboard</h1>
        <p className="mt-4 leading-relaxed text-stone-400">
          Sign in with the approved café admin email to manage reservations and messages.
        </p>

        <div className="mt-8 flex rounded-xl bg-stone-800/70 p-1">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setErrorMessage('');
              setNotice('');
            }}
            className={`flex-1 rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
              mode === 'login' ? 'bg-amber-500 text-stone-950' : 'text-stone-400 hover:text-amber-50'
            }`}
          >
            Sign in
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signup');
              setErrorMessage('');
              setNotice('');
            }}
            className={`flex-1 rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
              mode === 'signup' ? 'bg-amber-500 text-stone-950' : 'text-stone-400 hover:text-amber-50'
            }`}
          >
            Create account
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <input
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="Admin email"
            className="w-full rounded-xl border border-stone-700 bg-stone-800/70 px-4 py-3 text-amber-50 placeholder:text-stone-500 focus:border-amber-500 focus:outline-none"
          />
          <input
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Password"
            className="w-full rounded-xl border border-stone-700 bg-stone-800/70 px-4 py-3 text-amber-50 placeholder:text-stone-500 focus:border-amber-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-xl bg-amber-500 py-3.5 font-semibold text-stone-950 transition-colors hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {busy ? 'Please wait...' : mode === 'login' ? 'Open dashboard' : 'Create admin account'}
          </button>
        </form>

        {notice && <p className="mt-4 text-sm text-emerald-300">{notice}</p>}
        {errorMessage && <p role="alert" className="mt-4 text-sm text-red-300">{errorMessage}</p>}
        <a href="/" className="mt-8 flex items-center justify-center gap-2 text-sm text-stone-500 transition-colors hover:text-amber-400">
          <ArrowLeft className="h-4 w-4" />
          Back to the café website
        </a>
      </div>
    </main>
  );
}

function Dashboard({ session, onSignOut }: { session: Session; onSignOut: () => Promise<void> }) {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [status, setStatus] = useState<DashboardStatus>('loading');
  const [errorMessage, setErrorMessage] = useState('');
  const [actionId, setActionId] = useState<string | null>(null);

  async function refresh(): Promise<void> {
    setStatus('loading');
    setErrorMessage('');
    try {
      const data = await loadAdminData();
      setReservations(data.reservations);
      setMessages(data.messages);
      setStatus('ready');
    } catch (error) {
      setStatus('error');
      setErrorMessage(error instanceof Error ? error.message : 'Could not load the dashboard.');
    }
  }

  useEffect(() => {
    void refresh();
  }, []);

  const stats = useMemo(
    () => ({
      total: reservations.length,
      pending: reservations.filter((reservation) => reservation.status === 'pending').length,
      confirmed: reservations.filter((reservation) => reservation.status === 'confirmed').length,
    }),
    [reservations],
  );

  async function changeStatus(id: string, nextStatus: Exclude<ReservationStatus, 'pending'>): Promise<void> {
    setActionId(id);
    setErrorMessage('');
    try {
      await updateReservationStatus(id, nextStatus);
      setReservations((current) =>
        current.map((reservation) =>
          reservation.id === id ? { ...reservation, status: nextStatus } : reservation,
        ),
      );
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Could not update the reservation.');
    } finally {
      setActionId(null);
    }
  }

  return (
    <main className="min-h-screen bg-stone-100">
      <header className="border-b border-stone-200 bg-stone-950">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4">
          <a href="/" className="flex items-center gap-2 text-amber-50">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-amber-500 text-stone-950">
              <Coffee className="h-5 w-5" />
            </span>
            <span className="font-serif text-lg font-semibold">The Daily Grind</span>
          </a>
          <div className="flex items-center gap-4">
            <span className="hidden text-sm text-stone-400 sm:inline">{session.user.email}</span>
            <button
              type="button"
              onClick={() => void onSignOut()}
              className="flex items-center gap-2 rounded-full border border-stone-700 px-4 py-2 text-sm font-semibold text-stone-300 transition-colors hover:border-amber-500 hover:text-amber-400"
            >
              <LogOut className="h-4 w-4" />
              Sign out
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-5 py-12">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-amber-600">Café operations</p>
            <h1 className="mt-3 font-serif text-4xl font-bold text-stone-900">Welcome back</h1>
            <p className="mt-3 text-stone-600">Manage incoming bookings and visitor messages.</p>
          </div>
          <button
            type="button"
            onClick={() => void refresh()}
            disabled={status === 'loading'}
            className="flex items-center justify-center gap-2 rounded-full border border-stone-300 bg-white px-5 py-2.5 text-sm font-semibold text-stone-700 transition-colors hover:border-amber-400 hover:text-amber-700 disabled:opacity-60"
          >
            <RefreshCw className={`h-4 w-4 ${status === 'loading' ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        {errorMessage && (
          <p role="alert" className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {errorMessage}
          </p>
        )}

        <div className="mt-10 grid gap-5 sm:grid-cols-3">
          {[
            { label: 'Total reservations', value: stats.total },
            { label: 'Pending requests', value: stats.pending },
            { label: 'Confirmed visits', value: stats.confirmed },
          ].map((stat) => (
            <div key={stat.label} className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
              <p className="text-sm text-stone-500">{stat.label}</p>
              <p className="mt-2 font-serif text-4xl font-bold text-stone-900">{stat.value}</p>
            </div>
          ))}
        </div>

        <section className="mt-10">
          <div className="mb-5 flex items-center justify-between gap-4">
            <h2 className="font-serif text-2xl font-bold text-stone-900">Reservations</h2>
            <span className="text-sm text-stone-500">{reservations.length} saved</span>
          </div>
          <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
            {status === 'loading' ? (
              <p className="p-8 text-center text-stone-500">Loading reservations...</p>
            ) : reservations.length === 0 ? (
              <p className="p-8 text-center text-stone-500">No reservations have been submitted yet.</p>
            ) : (
              <div className="divide-y divide-stone-100">
                {reservations.map((reservation) => (
                  <article key={reservation.id} className="p-6">
                    <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                      <div>
                        <div className="flex flex-wrap items-center gap-3">
                          <h3 className="font-semibold text-stone-900">{reservation.customer_name}</h3>
                          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusClassName(reservation.status)}`}>
                            {statusLabel(reservation.status)}
                          </span>
                        </div>
                        <p className="mt-2 text-sm text-stone-600">
                          {formatDate(reservation.booking_date)} at {formatTime(reservation.booking_time)} · {reservation.guests} guests
                        </p>
                        <p className="mt-1 text-sm text-stone-500">{reservation.email} · {reservation.phone}</p>
                        {reservation.special_requests && (
                          <p className="mt-3 rounded-xl bg-stone-50 px-4 py-3 text-sm text-stone-600">
                            {reservation.special_requests}
                          </p>
                        )}
                      </div>
                      <div className="flex shrink-0 gap-2">
                        <button
                          type="button"
                          onClick={() => void changeStatus(reservation.id, 'confirmed')}
                          disabled={actionId === reservation.id || reservation.status === 'confirmed'}
                          className="flex items-center gap-1.5 rounded-lg border border-emerald-200 px-3 py-2 text-xs font-semibold text-emerald-700 transition-colors hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <CheckCircle2 className="h-4 w-4" />
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => void changeStatus(reservation.id, 'cancelled')}
                          disabled={actionId === reservation.id || reservation.status === 'cancelled'}
                          className="flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-700 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <XCircle className="h-4 w-4" />
                          Cancel
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>

        <section className="mt-10">
          <div className="mb-5 flex items-center justify-between gap-4">
            <h2 className="font-serif text-2xl font-bold text-stone-900">Contact messages</h2>
            <span className="text-sm text-stone-500">{messages.length} saved</span>
          </div>
          <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
            {status === 'loading' ? (
              <p className="p-8 text-center text-stone-500">Loading messages...</p>
            ) : messages.length === 0 ? (
              <p className="p-8 text-center text-stone-500">No contact messages have been submitted yet.</p>
            ) : (
              <div className="divide-y divide-stone-100">
                {messages.map((message) => (
                  <article key={message.id} className="p-6">
                    <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
                      <div>
                        <h3 className="font-semibold text-stone-900">{message.visitor_name}</h3>
                        <p className="mt-1 text-sm text-stone-500">{message.email}</p>
                      </div>
                      <time className="text-xs text-stone-400">{new Date(message.created_at).toLocaleString('en-IN')}</time>
                    </div>
                    <p className="mt-4 whitespace-pre-wrap leading-relaxed text-stone-700">{message.message}</p>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}

export default function AdminPortal() {
  const [session, setSession] = useState<Session | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [checking, setChecking] = useState(true);
  const [accessError, setAccessError] = useState('');

  useEffect(() => {
    let mounted = true;

    async function hydrate(nextSession: Session | null): Promise<void> {
      if (!mounted) return;
      setSession(nextSession);
      setAccessError('');
      if (!nextSession) {
        setIsAdmin(false);
        setChecking(false);
        return;
      }

      setChecking(true);
      try {
        const allowed = await checkIsAdmin();
        if (!mounted) return;
        setIsAdmin(allowed);
        if (!allowed) setAccessError('This account is not approved for the admin dashboard.');
      } catch (error) {
        if (!mounted) return;
        setIsAdmin(false);
        setAccessError(error instanceof Error ? error.message : 'Could not verify admin access.');
      } finally {
        if (mounted) setChecking(false);
      }
    }

    void supabase.auth.getSession().then(({ data }) => hydrate(data.session));
    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      void (async () => {
        await hydrate(nextSession);
      })();
    });

    return () => {
      mounted = false;
      data.subscription.unsubscribe();
    };
  }, []);

  async function signOut(): Promise<void> {
    await supabase.auth.signOut();
    setSession(null);
    setIsAdmin(false);
  }

  if (checking) {
    return <div className="flex min-h-screen items-center justify-center bg-stone-950 text-amber-50">Checking access...</div>;
  }

  if (!session || !isAdmin) {
    return (
      <>
        <AuthScreen onAuthenticated={setSession} />
        {accessError && <p className="fixed bottom-5 left-1/2 -translate-x-1/2 rounded-lg bg-red-950 px-4 py-3 text-sm text-red-200">{accessError}</p>}
      </>
    );
  }

  return <Dashboard session={session} onSignOut={signOut} />;
}
