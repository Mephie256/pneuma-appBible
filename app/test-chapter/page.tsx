'use client';

import { useEffect, useState } from 'react';

export default function TestChapterPage() {
  const [result, setResult] = useState<string>('Testing...');

  useEffect(() => {
    async function testAPI() {
      console.log('🧪 TEST PAGE: Making API call');
      
      try {
        // Test with known good data: book_id 67 (Matthew), chapter 1
        const url = `/api/bible-verses?bookId=67&chapter=1`;
        console.log('🧪 TEST PAGE: Calling', url);
        
        const response = await fetch(url);
        console.log('🧪 TEST PAGE: Response status:', response.status);
        
        const data = await response.json();
        console.log('🧪 TEST PAGE: Response data:', data);
        
        if (data.success) {
          setResult(`✅ SUCCESS! Found ${data.verses.length} verses:\n\n${JSON.stringify(data, null, 2)}`);
        } else {
          setResult(`❌ API returned success=false:\n\n${JSON.stringify(data, null, 2)}`);
        }
      } catch (error) {
        console.error('🧪 TEST PAGE: Error:', error);
        setResult(`❌ Error: ${error}`);
      }
    }
    
    testAPI();
  }, []);

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg p-8">
        <h1 className="text-3xl font-bold mb-4">API Test Page</h1>
        <p className="text-gray-600 mb-6">
          Testing: /api/bible-verses?bookId=67&chapter=1
        </p>
        <pre className="bg-gray-50 border p-4 rounded whitespace-pre-wrap font-mono text-sm">
          {result}
        </pre>
        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded">
          <p className="font-semibold">Check browser console (F12) for detailed logs</p>
        </div>
      </div>
    </div>
  );
}
