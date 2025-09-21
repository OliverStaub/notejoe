'use client';

import { useState } from 'react';
import { client } from '@/lib/appwrite';
import { AppwriteException } from 'appwrite';

export default function Home() {
  const [connectionStatus, setConnectionStatus] = useState<'idle' | 'testing' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const testConnection = async () => {
    if (connectionStatus === 'testing') return;
    
    // Check if client is initialized
    if (!client) {
      setConnectionStatus('error');
      setMessage('❌ Appwrite client not initialized');
      return;
    }
    
    setConnectionStatus('testing');
    setMessage('Testing connection...');
    
    try {
      const result = await client.ping();
      setConnectionStatus('success');
      setMessage('✅ Connected to Appwrite successfully!');
      console.log('Ping result:', result);
    } catch (err) {
      setConnectionStatus('error');
      const errorMessage = err instanceof AppwriteException 
        ? err.message 
        : 'Something went wrong';
      setMessage(`❌ Connection failed: ${errorMessage}`);
      console.error('Connection error:', err);
    }
  };

  return (
    <div className="font-sans grid grid-rows-[20px_1fr_20px] items-center justify-items-center min-h-screen p-8 pb-20 gap-16 sm:p-20">
      <main className="flex flex-col gap-[32px] row-start-2 items-center sm:items-start">
        <div className="text-center sm:text-left">
          <h1 className="text-2xl font-bold mb-4">Digital Bullet Journal</h1>
          <p className="text-gray-600 dark:text-gray-400">Appwrite Connection Test</p>
        </div>

        <div className="flex flex-col items-center gap-4 p-6 border rounded-lg">
          {!client && (
            <div className="text-center mb-4">
              <p className="text-red-600 dark:text-red-400 text-sm mb-2">
                ⚠️ Appwrite client not initialized
              </p>
              <p className="text-xs text-gray-500">
                This usually means the app is running during build time.
              </p>
            </div>
          )}
          
          <button
            onClick={testConnection}
            disabled={connectionStatus === 'testing' || !client}
            className="rounded-full border border-solid border-transparent transition-colors flex items-center justify-center bg-foreground text-background gap-2 hover:bg-[#383838] dark:hover:bg-[#ccc] font-medium text-sm sm:text-base h-10 sm:h-12 px-4 sm:px-5 disabled:opacity-50"
          >
            {connectionStatus === 'testing' ? 'Testing...' : 'Send a ping'}
          </button>
          
          {message && (
            <p className={`text-sm ${
              connectionStatus === 'success' 
                ? 'text-green-600 dark:text-green-400' 
                : connectionStatus === 'error'
                ? 'text-red-600 dark:text-red-400'
                : 'text-gray-600 dark:text-gray-400'
            }`}>
              {message}
            </p>
          )}
        </div>

        <div className="text-xs text-gray-500 dark:text-gray-400 text-center">
          <p>Project ID: {process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID}</p>
          <p>Endpoint: {process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT}</p>
        </div>
      </main>
    </div>
  );
}
