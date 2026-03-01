'use client';

import { useEffect, useState } from 'react';

export default function TestAPIPage() {
  const [results, setResults] = useState<any>({});

  useEffect(() => {
    const runTests = async () => {
      const tests: any = {};

      // Test 1: Direct API call with hardcoded values
      try {
        const url = '/api/bible-verses?bookId=1&chapter=1';
        console.log('🧪 Test 1: Calling', url);
        const response = await fetch(url);
        const data = await response.json();
        tests.test1 = {
          url,
          status: response.status,
          ok: response.ok,
          data
        };
        console.log('🧪 Test 1 result:', tests.test1);
      } catch (error) {
        tests.test1 = { error: String(error) };
      }

      // Test 2: Check URL construction
      const bookId = 1;
      const chapter = 1;
      const constructedUrl = `/api/bible-verses?bookId=${bookId}&chapter=${chapter}`;
      tests.test2 = {
        bookId,
        chapter,
        constructedUrl,
        note: 'URL construction test'
      };

      // Test 3: Test with URLSearchParams
      try {
        const params = new URLSearchParams({
          bookId: '1',
          chapter: '1'
        });
        const url = `/api/bible-verses?${params.toString()}`;
        console.log('🧪 Test 3: Calling', url);
        const response = await fetch(url);
        const data = await response.json();
        tests.test3 = {
          url,
          status: response.status,
          ok: response.ok,
          data
        };
        console.log('🧪 Test 3 result:', tests.test3);
      } catch (error) {
        tests.test3 = { error: String(error) };
      }

      setResults(tests);
    };

    runTests();
  }, []);

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">API Test Page</h1>
        
        <div className="bg-white rounded-lg shadow-lg p-6">
          <pre className="text-xs overflow-auto">
            {JSON.stringify(results, null, 2)}
          </pre>
        </div>

        <div className="mt-4 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <h2 className="font-bold mb-2">Instructions:</h2>
          <ol className="list-decimal list-inside space-y-1 text-sm">
            <li>Open browser DevTools (F12)</li>
            <li>Go to Console tab</li>
            <li>Look for 🧪 test messages</li>
            <li>Look for 🚨 API messages from the server</li>
            <li>Copy ALL messages and send them to me</li>
          </ol>
        </div>
      </div>
    </div>
  );
}
