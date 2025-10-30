const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000';

async function http<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...init,
  });
  if (!res.ok) {
    let message = 'Request failed';
    try { const j = await res.json(); message = j.error || message; } catch {}
    throw new Error(message);
  }
  return res.json();
}

export const api = {
  experiences: {
    list: () => http<{ data: any[] }>('/experiences'),
    get: (id: number) => http<{ data: any }>(`/experiences/${id}`),
  },
  promo: {
    validate: (code: string) => http<{ valid: boolean; type?: 'PERCENT'|'FLAT'; value?: number }>(
      '/promo/validate', { method: 'POST', body: JSON.stringify({ code }) }
    ),
  },
  bookings: {
    create: (payload: { experienceId: number; slotId: number; name: string; email: string; promoCode?: string }) =>
      http<{ data: any }>(
        '/bookings',
        { method: 'POST', body: JSON.stringify(payload) }
      ),
  },
};
