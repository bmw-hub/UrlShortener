import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';

export default function RedirectHandler() {
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const handleRedirect = async () => {
      const path = window.location.pathname.substring(1);

      if (!path) {
        setLoading(false);
        return;
      }

      try {
        const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/redirect/${path}`;
        const response = await fetch(apiUrl, {
          headers: {
            'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || 'URL not found');
        }

        window.location.href = data.redirectUrl;
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to redirect');
        setLoading(false);
      }
    };

    handleRedirect();
  }, []);

  if (!window.location.pathname || window.location.pathname === '/') {
    return null;
  }

  if (loading) {
    return (
      <div className="fixed inset-0 bg-white flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="animate-spin h-12 w-12 text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">Redirecting...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="fixed inset-0 bg-white flex items-center justify-center">
        <div className="text-center max-w-md p-8">
          <div className="text-6xl mb-4">404</div>
          <h1 className="text-2xl font-bold text-gray-800 mb-2">Link Not Found</h1>
          <p className="text-gray-600 mb-6">{error}</p>
          <a
            href="/"
            className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-6 rounded-lg transition-colors"
          >
            Go to Homepage
          </a>
        </div>
      </div>
    );
  }

  return null;
}
