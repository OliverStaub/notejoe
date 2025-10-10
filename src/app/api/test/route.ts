import { NextResponse } from 'next/server';

export async function GET() {
  console.log('🔵 Test API route called');
  
  return NextResponse.json({
    success: true,
    message: 'API routes are working!',
    environment: {
      hasAnthropicKey: !!process.env.ANTHROPIC_API_KEY,
      nodeVersion: process.version,
      timestamp: new Date().toISOString()
    }
  });
}
