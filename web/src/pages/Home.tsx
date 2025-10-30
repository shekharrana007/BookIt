import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import Loader from '../components/Loader';
import ErrorState from '../components/ErrorState';
import ExperienceCard from '../components/ExperienceCard';
import { Experience } from '../types';

export default function Home() {
  const [data, setData] = useState<Experience[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    api.experiences
      .list()
      .then((res) => {
        if (!mounted) return;
        setData(res.data as any);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
    return () => {
      mounted = false;
    };
  }, []);

  if (loading) return <Loader />;
  if (error) return <ErrorState message={error} />;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Explore Experiences</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {data.map((item) => (
          <ExperienceCard key={item.id} item={item} />
        ))}
      </div>
    </div>
  );
}
