import { useState, useEffect } from 'react';
import { Link2, QrCode } from 'lucide-react';
import UrlShortenerForm from './components/UrlShortenerForm';
import QRCodeGenerator from './components/QRCodeGenerator';
import RecentLinks from './components/RecentLinks';
import RedirectHandler from './components/RedirectHandler';

function App() {
  const [activeTab, setActiveTab] = useState<'shorten' | 'qrcode'>('shorten');
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [isHomePage, setIsHomePage] = useState(true);

  useEffect(() => {
    setIsHomePage(window.location.pathname === '/');
  }, []);

  if (!isHomePage) {
    return <RedirectHandler />;
  }

  const handleUrlShortened = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2 rounded-lg">
              <Link2 className="text-white" size={24} />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">YourL</h1>
              <p className="text-sm text-gray-600">URL Shortener, Branded Short Links & Analytics</p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <p className="text-center text-gray-700 mb-6">
            You can use branded domains for fully custom links, track link analytics, and enjoy other powerful features with our paid plans.
          </p>

          <div className="flex justify-center gap-2 mb-8">
            <button
              onClick={() => setActiveTab('shorten')}
              className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-all ${
                activeTab === 'shorten'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              <Link2 size={20} />
              Shorten a Link
            </button>
            <button
              onClick={() => setActiveTab('qrcode')}
              className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-all ${
                activeTab === 'qrcode'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              <QrCode size={20} />
              Generate QR Code
            </button>
          </div>

          {activeTab === 'shorten' ? (
            <UrlShortenerForm onUrlShortened={handleUrlShortened} />
          ) : (
            <QRCodeGenerator />
          )}
        </div>

        <div className="max-w-3xl mx-auto">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Your Recent Links:</h2>
          <RecentLinks refreshTrigger={refreshTrigger} />
        </div>
      </main>

      <footer className="bg-white border-t border-gray-200 mt-16">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="text-center text-gray-600 text-sm">
            <p>&copy; 2024 YourL. All rights reserved.</p>
            <div className="flex justify-center gap-4 mt-2">
              <a href="#" className="hover:text-blue-600">Terms of Service</a>
              <a href="#" className="hover:text-blue-600">Privacy Policy</a>
              <a href="#" className="hover:text-blue-600">Use of Cookies</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
