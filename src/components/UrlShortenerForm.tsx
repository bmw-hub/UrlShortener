import { useState } from 'react';
import { Link2, Copy, Check } from 'lucide-react';

interface UrlShortenerFormProps {
  onUrlShortened: () => void;
}

export default function UrlShortenerForm({ onUrlShortened }: UrlShortenerFormProps) {
  const [longUrl, setLongUrl] = useState('');
  const [customAlias, setCustomAlias] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<{ shortUrl: string; originalUrl: string } | null>(null);
  const [copied, setCopied] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/url-shortener/shorten`;
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          originalUrl: longUrl,
          customAlias: customAlias || undefined,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to shorten URL');
      }

      setResult({
        shortUrl: `${window.location.origin}/${data.shortCode}`,
        originalUrl: data.originalUrl,
      });
      setLongUrl('');
      setCustomAlias('');
      onUrlShortened();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (result) {
      await navigator.clipboard.writeText(result.shortUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto">
      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-md p-6 mb-6">
        <div className="mb-4">
          <label htmlFor="longUrl" className="block text-sm font-medium text-gray-700 mb-2">
            Long URL <span className="text-red-500">*</span>
          </label>
          <input
            type="url"
            id="longUrl"
            value={longUrl}
            onChange={(e) => setLongUrl(e.target.value)}
            placeholder="Paste long URL here"
            required
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
          />
        </div>

        <div className="mb-4">
          <label htmlFor="domain" className="block text-sm font-medium text-gray-700 mb-2">
            Domain
          </label>
          <div className="flex items-center">
            <div className="flex-1 flex items-center border border-gray-300 rounded-lg overflow-hidden">
              <span className="px-4 py-3 bg-gray-50 text-gray-700 border-r border-gray-300">
                yourl.com
              </span>
              <span className="px-2 text-gray-400">/</span>
              <input
                type="text"
                id="alias"
                value={customAlias}
                onChange={(e) => setCustomAlias(e.target.value)}
                placeholder="Alias (optional)"
                className="flex-1 px-4 py-3 outline-none"
              />
            </div>
          </div>
          {customAlias && customAlias.length < 5 && (
            <p className="text-xs text-gray-500 mt-1">Must be at least 5 characters</p>
          )}
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading || !longUrl || (customAlias.length > 0 && customAlias.length < 5)}
          className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-medium py-3 rounded-lg transition-colors flex items-center justify-center gap-2"
        >
          <Link2 size={20} />
          {loading ? 'Shortening...' : 'Shorten Link'}
        </button>

        <p className="text-xs text-gray-500 mt-3 text-center">
          By clicking Shorten Link, you agree with our Terms of Service, Privacy Policy, and Use of Cookies.
        </p>
      </form>

      {result && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-green-800 mb-3">Your shortened link is ready!</h3>
          <div className="flex items-center gap-2 mb-2">
            <input
              type="text"
              value={result.shortUrl}
              readOnly
              className="flex-1 px-4 py-2 bg-white border border-green-300 rounded-lg text-green-800 font-medium"
            />
            <button
              onClick={handleCopy}
              className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors flex items-center gap-2"
            >
              {copied ? <Check size={18} /> : <Copy size={18} />}
              {copied ? 'Copied!' : 'Copy'}
            </button>
          </div>
          <p className="text-sm text-gray-600">
            Original: <span className="text-gray-800">{result.originalUrl}</span>
          </p>
        </div>
      )}
    </div>
  );
}
