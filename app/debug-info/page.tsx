'use client';

import { useEffect, useState } from 'react';

export default function DebugInfo() {
  const [info, setInfo] = useState<any>(null);
  
  useEffect(() => {
    console.log('🔍 DEBUG PAGE LOADED');
    
    // Test API endpoint
    fetch('/api/debug')
      .then(res => res.json())
      .then(data => {
        console.log('🔍 Debug API response:', data);
        setInfo(data);
      })
      .catch(err => {
        console.error('🔍 Debug API error:', err);
      });
      
    // Test bible-verses endpoint with known good data
    const testUrl = '/api/bible-verses?bookId=67&chapter=1';
    console.log('🔍 Testing:', testUrl);
    
    fetch(testUrl)
      .then(async res => {
        console.log('🔍 Bible verses response status:', res.status);
        const text = await res.text();
        console.log('🔍 Bible verses raw response:', text);
        try {
          const json = JSON.parse(text);
          console.log('🔍 Bible verses parsed:', json);
        } catch (e) {
          console.error('🔍 Failed to parse response');
        }
      })
      .catch(err => {
        console.error('🔍 Bible verses error:', err);
      });
  }, []);
  
  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg p-8">
        <h1 className="text-3xl font-bold mb-6">Debug Information</h1>
        
        <div className="space-y-4">
          <div>
            <h2 className="font-semibold text-lg mb-2">Current URL:</h2>
            <pre className="bg-gray-100 p-4 rounded overflow-x-auto">
              {typeof window !== 'undefined' ? window.location.href : 'Loading...'}
            </pre>
          </div>
          
          <div>
            <h2 className="font-semibold text-lg mb-2">Debug API Response:</h2>
            <pre className="bg-gray-100 p-4 rounded overflow-x-auto">
              {info ? JSON.stringify(info, null, 2) : 'Loading...'}
            </pre>
          </div>
          
          <div>
            <h2 className="font-semibold text-lg mb-2">Console:</h2>
            <p className="text-sm text-gray-600">Open browser console (F12) to see all debug logs</p>
          </div>
          
          <div className="mt-6">
            <h2 className="font-semibold text-lg mb-2">Test Links:</h2>
            <div className="space-y-2">
              <a href="/bible-reader/67/1" className="block text-blue-600 hover:underline">
                → /bible-reader/67/1 (Matthew Chapter 1)
              </a>
              <a href="/test-chapter" className="block text-blue-600 hover:underline">
                → /test-chapter (Test page)
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
