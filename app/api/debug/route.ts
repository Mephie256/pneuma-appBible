import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  console.log('🔍 DEBUG ENDPOINT CALLED');
  console.log('🔍 URL:', request.url);
  console.log('🔍 Headers:', Object.fromEntries(request.headers.entries()));
  
  return NextResponse.json({
    message: 'Debug endpoint working',
    url: request.url,
    timestamp: new Date().toISOString()
  });
}
