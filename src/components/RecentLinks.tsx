import { useEffect, useState } from 'react';
import { ExternalLink, BarChart3, Copy, Check } from 'lucide-react';
import { ShortenedUrl } from '../types';

interface RecentLinksProps {
  refreshTrigger: number;
}

export default function RecentLinks({ refreshTrigger }: RecentLinksProps) {
  const [links, setLinks] = useState<ShortenedUrl[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    fetchRecentLinks();
  }, [refreshTrigger]);

  const fetchRecentLinks = async () => {
    try {
      const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/url-shortener/recent`;
      const response = await fetch(apiUrl, {
        headers: {
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
        },
      });

      const data = await response.json();
      setLinks(data.urls || []);
    } catch (error) {
      console.error('Failed to fetch recent links:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async (shortCode: string) => {
    const shortUrl = `${window.location.origin}/${shortCode}`;
    await navigator.clipboard.writeText(shortUrl);
    setCopiedId(shortCode);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="text-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
      </div>
    );
  }

  if (links.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        No recent links yet. Create your first short link above!
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {links.map((link) => (
        <div
          key={link.id}
          className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <a
                  href={`/${link.short_code}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:text-blue-700 font-medium text-lg truncate"
                >
                  yourl.com/{link.short_code}
                </a>
                {link.custom_alias && (
                  <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">
                    Custom
                  </span>
                )}
              </div>
              <p className="text-gray-600 text-sm truncate mb-2">
                {link.original_url}
              </p>
              <div className="flex items-center gap-4 text-xs text-gray-500">
                <span>{formatDate(link.created_at)}</span>
                <span className="flex items-center gap-1">
                  <BarChart3 size={14} />
                  {link.clicks} clicks
                </span>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => handleCopy(link.short_code)}
                className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                title="Copy link"
              >
                {copiedId === link.short_code ? <Check size={18} /> : <Copy size={18} />}
              </button>
              <a
                href={link.original_url}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                title="Visit original URL"
              >
                <ExternalLink size={18} />
              </a>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
