"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function Home() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  
  const handleGetStarted = () => {
    router.push('/chat');
  };

  return (
    <main className="min-h-screen p-8 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Ana 2.0 - Dev Tools</h1>
      
      <div className="space-y-4">
        <div className="p-4 border rounded-lg">
          <h2 className="text-xl font-semibold mb-4">Get Started with Ana</h2>
          <p className="mb-4">Ana is an AI-powered tool designed to assist with various tasks. Learn more about Ana's capabilities and get started with a conversation.</p>
          <button
            onClick={handleGetStarted}
            className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded"
          >
            Start a Conversation
          </button>
        </div>

        <div className="p-4 border rounded-lg">
          <h2 className="text-xl font-semibold mb-4">What can Ana do?</h2>
          <ul className="space-y-2">
            <li className="flex justify-between items-center p-2 bg-gray-50 rounded">
              <div>
                <div className="font-medium">Google OAuth</div>
                <div className="text-sm text-gray-600">Connect your Google account to access Ana's features.</div>
              </div>
            </li>
            <li className="flex justify-between items-center p-2 bg-gray-50 rounded">
              <div>
                <div className="font-medium">Calendar Tools</div>
                <div className="text-sm text-gray-600">Manage your calendar events and create new ones with Ana's assistance.</div>
              </div>
            </li>
            <li className="flex justify-between items-center p-2 bg-gray-50 rounded">
              <div>
                <div className="font-medium">Email Tools</div>
                <div className="text-sm text-gray-600">Send daily briefs and other emails with Ana's help.</div>
              </div>
            </li>
          </ul>
        </div>
      </div>
    </main>
  );
}
