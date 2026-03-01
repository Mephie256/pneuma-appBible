'use client';

import { useState } from 'react';

export default function TestVersesPage() {
  const [response, setResponse] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const testApi = async () => {
    setLoading(true);
    try {
      const url = '/api/bible-verses?bookId=1&chapter=1';
      console.log('Testing URL:', url);
      
      const res = await fetch(url);
      console.log('Response status:', res.status);
      console.log('Response headers:', Object.fromEntries(res.headers.entries()));
      
      const text = await res.text();
      console.log('Response text:', text);
      
      setResponse(`Status: ${res.status}\n\nHeaders:\n${JSON.stringify(Object.fromEntries(res.headers.entries()), null, 2)}\n\nBody:\n${text}`);
    } catch (error) {
      console.error('Error:', error);
      setResponse(`Error: ${error}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">Test Bible Verses API</h1>
        
        <button
          onClick={testApi}
          disabled={loading}
          className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 mb-6"
        >
          {loading ? 'Testing...' : 'Test /api/bible-verses?bookId=1&chapter=1'}
        </button>
        
        {response && (
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-bold mb-4">Response:</h2>
            <pre className="bg-gray-50 p-4 rounded overflow-x-auto text-sm">
              {response}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
