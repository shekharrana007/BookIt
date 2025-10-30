import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../lib/api';
import Loader from '../components/Loader';
import ErrorState from '../components/ErrorState';
import { Experience, Slot } from '../types';

export default function Details() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [exp, setExp] = useState<Experience & { slots: Slot[] } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedSlotId, setSelectedSlotId] = useState<number | null>(null);

  useEffect(() => {
    if (!id) return;
    let mounted = true;
    api.experiences
      .get(Number(id))
      .then((res) => {
        if (!mounted) return;
        setExp(res.data as any);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
    return () => {
      mounted = false;
    };
  }, [id]);

  const selectedSlot = useMemo(() => exp?.slots.find(s => s.id === selectedSlotId) || null, [selectedSlotId, exp]);

  if (loading) return <Loader />;
  if (error || !exp) return <ErrorState message={error || 'Experience not found'} />;

  return (
    <div className="grid lg:grid-cols-2 gap-6">
      <div>
        <img src={exp.coverImageUrl} alt={exp.title} className="w-full h-80 object-cover rounded-lg" />
        <h1 className="mt-4 text-2xl font-bold">{exp.title}</h1>
        <p className="text-gray-500">{exp.location}</p>
        <p className="mt-4 text-gray-700">{exp.longDescription || exp.shortDescription}</p>
      </div>
      <div className="space-y-4">
        <div className="p-4 border rounded-lg">
          <h2 className="font-semibold mb-2">Available Slots</h2>
          <div className="space-y-2 max-h-64 overflow-auto">
            {exp.slots.map((s) => {
              const soldOut = s.bookedCount >= s.capacity;
              return (
                <button
                  key={s.id}
                  onClick={() => setSelectedSlotId(s.id)}
                  disabled={soldOut}
                  className={`w-full text-left px-3 py-2 rounded border flex items-center justify-between ${selectedSlotId === s.id ? 'border-brand-600 bg-brand-50' : ''} ${soldOut ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-50'}`}
                >
                  <span>{new Date(s.date).toLocaleString()}</span>
                  <span className="text-sm text-gray-500">{s.capacity - s.bookedCount} left</span>
                </button>
              );
            })}
          </div>
        </div>
        <div className="p-4 border rounded-lg">
          <div className="flex items-center justify-between">
            <span className="font-semibold">Price</span>
            <span className="font-bold">₹{(exp.basePrice / 100).toFixed(2)}</span>
          </div>
          <button
            className="mt-4 w-full bg-brand-600 text-white py-2.5 rounded disabled:opacity-50"
            disabled={!selectedSlot}
            onClick={() => {
              if (!selectedSlot) return;
              navigate('/checkout', { state: { experience: exp, slot: selectedSlot } });
            }}
          >
            Continue to Checkout
          </button>
        </div>
      </div>
    </div>
  );
}
