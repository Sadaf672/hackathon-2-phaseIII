"use client";

import { useState, useRef, useEffect } from 'react';
import { useAuth } from '@/components/AuthProviderWrapper';
import { sendMessage } from '@/lib/api';
import { useRouter } from 'next/navigation';

export default function ChatPage() {
  const [messages, setMessages] = useState<{ id: number; role: string; content: string; timestamp: Date }[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [currentConversationId, setCurrentConversationId] = useState<number | null>(null);
  const messagesEndRef = useRef<null | HTMLDivElement>(null);
  const auth = useAuth();
  // Check if user is authenticated using the token
  const isPending = false; // Our custom auth doesn't have an isPending property
  const session = auth.token ? { user: auth.user } : null;
  const router = useRouter();

  // Check if user is authenticated
  useEffect(() => {
    if (!auth.loading && !auth.token) {
      // Redirect to login if not authenticated
      router.push('/(auth)/login');
    }
  }, [auth.token, auth.loading, router]);

  // Show loading state while checking auth status
  if (auth.loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  // Redirect if not authenticated
  if (!auth.token) {
    return null; // The redirect effect will handle navigation
  }

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || !auth.token || isLoading) return;

    const userMessage = {
      id: Date.now(),
      role: 'user',
      content: inputValue,
      timestamp: new Date()
    };

    // Add user message to the chat
    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      // Send message to backend directly using the token from auth context
      // Extract the user ID from the JWT token
      const { decodeJWT } = await import('@/lib/api');
      console.log('Auth token available:', !!auth.token);
      const tokenPayload = decodeJWT(auth.token || '');
      console.log('Decoded token payload:', tokenPayload);

      if (!tokenPayload || !tokenPayload.sub) {
        throw new Error('User ID not found in token');
      }

      console.log('Sending message with userId:', tokenPayload.sub);
      const response = await sendMessage(
        auth.token || '',
        tokenPayload.sub,
        inputValue,
        currentConversationId
      );

      // Update conversation ID if it's the first message
      if (!currentConversationId) {
        setCurrentConversationId(response.conversation_id);
      }

      // Add AI response to the chat
      const aiMessage = {
        id: response.message_id,
        role: 'assistant',
        content: response.response,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, aiMessage]);
    } catch (error: any) {
      console.error('Error sending message:', error);

      // Determine error message based on error type
      let errorMessage = 'Sorry, I encountered an error. Please try again.';
      if (error.message?.includes('401') || error.message?.includes('403')) {
        errorMessage = 'Authentication error. Please log in again.';
        // Optionally redirect to login page
        setTimeout(() => {
          router.push('/(auth)/login');
        }, 2000);
      } else if (error.message?.includes('500')) {
        errorMessage = 'Server error. The AI assistant is temporarily unavailable. Please try again later.';
      } else if (error.message) {
        errorMessage = `Error: ${error.message}`;
      }

      setMessages(prev => [...prev, {
        id: Date.now(),
        role: 'assistant',
        content: errorMessage,
        timestamp: new Date()
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      <header className="bg-white shadow-sm py-4 px-6">
        <h1 className="text-xl font-semibold text-gray-800">Todo AI Assistant</h1>
      </header>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <h2 className="text-lg font-medium text-gray-700 mb-2">Welcome to your Todo AI Assistant!</h2>
            <p className="text-gray-500 max-w-md">
              I can help you manage your tasks. Try commands like "Add a task to buy groceries", 
              "Show me my pending tasks", or "Complete task #1".
            </p>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] rounded-lg px-4 py-2 ${
                  msg.role === 'user'
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-200 text-gray-800'
                }`}
              >
                <div className="whitespace-pre-wrap">{msg.content}</div>
                <div className={`text-xs mt-1 ${msg.role === 'user' ? 'text-blue-200' : 'text-gray-500'}`}>
                  {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="bg-white border-t p-4">
        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Type your message here..."
            className="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            disabled={isLoading}
          />
          <button
            type="submit"
            className="bg-blue-500 text-white rounded-lg px-4 py-2 hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
            disabled={isLoading || !inputValue.trim()}
          >
            Send
          </button>
        </form>
      </div>
    </div>
  );
}