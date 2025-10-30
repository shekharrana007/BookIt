import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { api } from '../lib/api';
import { Experience, Slot } from '../types';

export default function Checkout() {
  const navigate = useNavigate();
  const { state } = useLocation() as { state?: { experience: Experience; slot: Slot } };
  const exp = state?.experience;
  const slot = state?.slot;

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [promoCode, setPromoCode] = useState('');
  const [promo, setPromo] = useState<{ type: 'PERCENT'|'FLAT'; value: number } | null>(null);
  const [validating, setValidating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!exp || !slot) navigate('/', { replace: true });
  }, [exp, slot, navigate]);

  const discount = useMemo(() => {
    if (!exp || !promo) return 0;
    if (promo.type === 'PERCENT') return Math.round((exp.basePrice * promo.value) / 100);
    return promo.value;
  }, [exp, promo]);

  const total = useMemo(() => {
    if (!exp) return 0;
    return Math.max(0, exp.basePrice - discount);
  }, [exp, discount]);

  if (!exp || !slot) return null;

  const validatePromo = async () => {
    setError(null);
    if (!promoCode) { setPromo(null); return; }
    setValidating(true);
    try {
      const res = await api.promo.validate(promoCode);
      if (res.valid && res.type && typeof res.value === 'number') {
        setPromo({ type: res.type, value: res.value });
      } else {
        setPromo(null);
        setError('Invalid promo code');
      }
    } catch (e: any) {
      setError(e.message);
    } finally {
      setValidating(false);
    }
  };

  const placeOrder = async () => {
    setSubmitting(true);
    setError(null);
    try {
      const res = await api.bookings.create({
        experienceId: exp.id,
        slotId: slot.id,
        name,
        email,
        promoCode: promoCode || undefined,
      });
      navigate('/result', { state: { success: true, booking: res.data, experience: exp, slot, total } });
    } catch (e: any) {
      navigate('/result', { state: { success: false, message: e.message } });
    } finally {
      setSubmitting(false);
    }
  };

  const isValid = name.trim().length >= 2 && /.+@.+\..+/.test(email);

  return (
    <div className="grid lg:grid-cols-2 gap-6">
      <div className="space-y-4">
        <div className="p-4 border rounded-lg">
          <h2 className="font-semibold mb-3">Your Details</h2>
          <div className="space-y-3">
            <div>
              <label className="block text-sm mb-1">Name</label>
              <input className="w-full border rounded px-3 py-2" value={name} onChange={(e)=>setName(e.target.value)} placeholder="John Doe" />
            </div>
            <div>
              <label className="block text-sm mb-1">Email</label>
              <input className="w-full border rounded px-3 py-2" value={email} onChange={(e)=>setEmail(e.target.value)} placeholder="you@example.com" />
            </div>
          </div>
        </div>
        <div className="p-4 border rounded-lg">
          <h2 className="font-semibold mb-3">Promo Code</h2>
          <div className="flex gap-2">
            <input className="flex-1 border rounded px-3 py-2" value={promoCode} onChange={(e)=>setPromoCode(e.target.value)} placeholder="SAVE10 / FLAT100" />
            <button className="px-4 rounded bg-gray-900 text-white disabled:opacity-50" disabled={validating} onClick={validatePromo}>{validating ? 'Checking…' : 'Apply'}</button>
          </div>
          {promo && <p className="mt-2 text-green-700 text-sm">Applied {promo.type === 'PERCENT' ? `${promo.value}%` : `₹${promo.value}`} off</p>}
          {error && <p className="mt-2 text-red-600 text-sm">{error}</p>}
        </div>
      </div>
      <div className="p-4 border rounded-lg h-fit">
        <h2 className="font-semibold mb-3">Order Summary</h2>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span>{exp.title}</span>
            <span>₹{(exp.basePrice/100).toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-gray-600">
            <span>Selected</span>
            <span>{new Date(slot.date).toLocaleString()}</span>
          </div>
          {discount > 0 && (
            <div className="flex justify-between text-green-700">
              <span>Discount</span>
              <span>-₹{(discount/100).toFixed(2)}</span>
            </div>
          )}
          <div className="border-t pt-2 flex justify-between font-semibold">
            <span>Total</span>
            <span>₹{(total/100).toFixed(2)}</span>
          </div>
        </div>
        <button
          className="mt-4 w-full bg-brand-600 text-white py-2.5 rounded disabled:opacity-50"
          disabled={!isValid || submitting}
          onClick={placeOrder}
        >
          {submitting ? 'Placing…' : 'Place Booking'}
        </button>
      </div>
    </div>
  );
}
