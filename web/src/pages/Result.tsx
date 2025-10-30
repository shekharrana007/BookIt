import { Link, useLocation, useNavigate } from 'react-router-dom';

export default function Result() {
  const navigate = useNavigate();
  const { state } = useLocation() as { state?: any };
  const success = state?.success as boolean | undefined;
  const booking = state?.booking;
  const message = state?.message as string | undefined;
  const total = state?.total as number | undefined;
  const experience = state?.experience as { title: string } | undefined;
  const slot = state?.slot as { date: string } | undefined;

  if (success === undefined) {
    navigate('/', { replace: true });
    return null;
  }

  if (!success) {
    return (
      <div className="text-center py-16">
        <h1 className="text-2xl font-bold text-red-600 mb-2">Booking Failed</h1>
        <p className="text-gray-600 mb-6">{message || 'Please try again later.'}</p>
        <Link to="/" className="inline-block px-4 py-2 rounded bg-gray-900 text-white">Back to Home</Link>
      </div>
    );
  }

  return (
    <div className="text-center py-16">
      <h1 className="text-2xl font-bold text-green-700 mb-2">Booking Confirmed</h1>
      <p className="text-gray-600 mb-4">Your booking ID is <span className="font-mono">{booking?.id}</span></p>
      {experience && <p className="mb-1">{experience.title}</p>}
      {slot && <p className="mb-4 text-sm text-gray-600">{new Date(slot.date).toLocaleString()}</p>}
      {typeof total === 'number' && <p className="font-semibold mb-6">Paid: ₹{(total/100).toFixed(2)}</p>}
      <Link to="/" className="inline-block px-4 py-2 rounded bg-brand-600 text-white">Explore More</Link>
    </div>
  );
}
