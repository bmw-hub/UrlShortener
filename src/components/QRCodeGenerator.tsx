import { useState } from 'react';
import { QrCode, Download } from 'lucide-react';

export default function QRCodeGenerator() {
  const [url, setUrl] = useState('');
  const [qrCodeUrl, setQrCodeUrl] = useState('');
  const [loading, setLoading] = useState(false);

  const generateQRCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const qrApiUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(url)}`;
      setQrCodeUrl(qrApiUrl);
    } catch (error) {
      console.error('Failed to generate QR code:', error);
    } finally {
      setLoading(false);
    }
  };

  const downloadQRCode = async () => {
    if (!qrCodeUrl) return;

    try {
      const response = await fetch(qrCodeUrl);
      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = 'qrcode.png';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);
    } catch (error) {
      console.error('Failed to download QR code:', error);
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto">
      <form onSubmit={generateQRCode} className="bg-white rounded-lg shadow-md p-6 mb-6">
        <div className="mb-4">
          <label htmlFor="qrUrl" className="block text-sm font-medium text-gray-700 mb-2">
            Enter URL for QR Code <span className="text-red-500">*</span>
          </label>
          <input
            type="url"
            id="qrUrl"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="Paste URL here"
            required
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={loading || !url}
          className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-medium py-3 rounded-lg transition-colors flex items-center justify-center gap-2"
        >
          <QrCode size={20} />
          {loading ? 'Generating...' : 'Generate QR Code'}
        </button>
      </form>

      {qrCodeUrl && (
        <div className="bg-white rounded-lg shadow-md p-6 text-center">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Your QR Code</h3>
          <div className="inline-block p-4 bg-gray-50 rounded-lg mb-4">
            <img src={qrCodeUrl} alt="QR Code" className="w-64 h-64" />
          </div>
          <button
            onClick={downloadQRCode}
            className="bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-6 rounded-lg transition-colors flex items-center justify-center gap-2 mx-auto"
          >
            <Download size={18} />
            Download QR Code
          </button>
        </div>
      )}
    </div>
  );
}
