import React, { useState, useEffect, useRef } from 'react';
import { Bot, X, Send, Sparkles, Loader2, ArrowRight, Minimize2, MessageSquare } from 'lucide-react';
import { ChatMessage } from '../../types.js';

interface AIChatbotProps {
  onNavigateToProduct?: (productId: string) => void;
}

export const AIChatbot: React.FC<AIChatbotProps> = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [sessionId] = useState(() => {
    let sid = localStorage.getItem('pinktech_chat_session');
    if (!sid) {
      sid = 'session_' + Math.random().toString(36).substring(2, 10);
      localStorage.setItem('pinktech_chat_session', sid);
    }
    return sid;
  });

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const suggestedQuestions = [
    'Recommend the best 4K Smart TVs',
    'Do you have vintage FM/AM radios?',
    'What Bluetooth speakers are waterproof?',
    'Compare soundbars vs 7.1 Home Theatre',
    'How do I buy & what are delivery fees?',
    'Explain Paystack payment methods',
  ];

  // Load chat history or set initial welcome message
  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await fetch(`/api/chatbot/history?sessionId=${sessionId}`);
        const data = await res.json();
        if (data.success && data.history && data.history.length > 0) {
          setMessages(data.history);
        } else {
          // Welcome greeting
          setMessages([
            {
              id: 'welcome',
              role: 'assistant',
              content: `👋 **Welcome to PinkTech Electronics!**\n\nI am **Pinky**, your personal AI Shopping Assistant. I'm connected directly to our real-time inventory of 4K LED TVs, retro & digital radios, Bluetooth boomboxes, and cinematic Dolby Atmos home theatres.\n\nHow can I help you find the perfect electronics today?`,
              timestamp: new Date().toISOString(),
            },
          ]);
        }
      } catch (err) {
        console.warn('Chatbot history fetch notice:', err);
      }
    };

    fetchHistory();
  }, [sessionId]);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isTyping, isOpen]);

  const handleSendMessage = async (textToSend?: string) => {
    const messageContent = (textToSend || input).trim();
    if (!messageContent || isTyping) return;

    setInput('');

    // Append user message immediately
    const userMsg: ChatMessage = {
      id: 'usr_' + Date.now(),
      role: 'user',
      content: messageContent,
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setIsTyping(true);

    try {
      const res = await fetch('/api/chatbot/message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId,
          message: messageContent,
        }),
      });

      const data = await res.json();
      if (data.success && data.reply) {
        const botMsg: ChatMessage = {
          id: 'bot_' + Date.now(),
          role: 'assistant',
          content: data.reply,
          timestamp: new Date().toISOString(),
        };
        setMessages((prev) => [...prev, botMsg]);
      } else {
        throw new Error(data.message || 'No reply received');
      }
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: 'err_' + Date.now(),
          role: 'assistant',
          content: `I'm having a brief connection hitch. Please ask again or browse our live categories above!`,
          timestamp: new Date().toISOString(),
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <>
      {/* Floating Chat Trigger Button at bottom-right */}
      <div className="fixed bottom-6 right-6 z-40">
        {!isOpen && (
          <button
            onClick={() => setIsOpen(true)}
            className="group relative flex items-center gap-2.5 py-3 px-4 rounded-full bg-gradient-to-r from-[#E91E63] to-[#F8BBD0] text-white shadow-xl hover:shadow-2xl hover:scale-105 active:scale-95 transition-all duration-300 font-semibold text-sm cursor-pointer"
            aria-label="Open AI Shopping Assistant"
          >
            <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center backdrop-blur-xs">
              <Bot className="w-5 h-5 animate-pulse" />
            </div>
            <span className="hidden sm:inline font-bold">Ask Pinky AI</span>
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-white"></span>
            </span>
          </button>
        )}
      </div>

      {/* Floating Chatbot Window */}
      {isOpen && (
        <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 w-[calc(100vw-2rem)] sm:w-96 md:w-[420px] h-[580px] max-h-[85vh] bg-white rounded-3xl shadow-2xl border border-[#F8BBD0] flex flex-col overflow-hidden animate-scale-up">
          {/* Header */}
          <div className="bg-gradient-to-r from-[#E91E63] via-[#F06292] to-[#F8BBD0] p-4 text-white flex items-center justify-between shadow-xs">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-2xl bg-white/20 backdrop-blur-xs flex items-center justify-center text-white shadow-inner">
                <Bot className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h4 className="font-bold text-base leading-tight">Pinky Shopping Assistant</h4>
                  <span className="text-[10px] font-bold bg-white/25 px-1.5 py-0.2 rounded-md">Live AI</span>
                </div>
                <p className="text-[11px] text-white/90">Connected to Real-time Inventory</p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors text-white"
            >
              <Minimize2 className="w-4 h-4" />
            </button>
          </div>

          {/* Messages Container */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-[#FFF8FA]/60">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex gap-2.5 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {m.role === 'assistant' && (
                  <div className="w-7 h-7 rounded-full bg-[#FCE4EC] border border-[#F8BBD0] text-[#E91E63] flex items-center justify-center shrink-0 mt-0.5 text-xs font-bold">
                    <Sparkles className="w-3.5 h-3.5" />
                  </div>
                )}
                <div
                  className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed shadow-xs ${
                    m.role === 'user'
                      ? 'bg-[#E91E63] text-white rounded-tr-none'
                      : 'bg-white text-[#29252A] border border-[#F8BBD0]/60 rounded-tl-none whitespace-pre-line'
                  }`}
                >
                  {m.content}
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex gap-2 items-center text-xs text-gray-500 bg-white p-2.5 rounded-2xl border border-[#F8BBD0] w-fit">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#E91E63]" />
                <span>Pinky is consulting product database...</span>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick Suggested Questions Pill Bar */}
          <div className="px-3 py-2 bg-white border-t border-gray-100 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {suggestedQuestions.map((q, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSendMessage(q)}
                className="whitespace-nowrap px-2.5 py-1 text-[11px] font-semibold text-[#E91E63] bg-[#FCE4EC] hover:bg-[#F8BBD0] rounded-full transition-colors shrink-0"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Input Footer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="p-3 bg-white border-t border-[#F8BBD0] flex items-center gap-2"
          >
            <input
              type="text"
              placeholder="Ask about TVs, radios, soundbars, or delivery..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={isTyping}
              className="flex-1 text-xs sm:text-sm py-2.5 px-3.5 bg-[#FFF8FA] border border-[#F8BBD0] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#E91E63] text-[#29252A]"
            />
            <button
              type="submit"
              disabled={!input.trim() || isTyping}
              aria-label="Send message"
              className="w-10 h-10 rounded-xl bg-[#E91E63] text-white flex items-center justify-center hover:bg-[#d81557] active:scale-95 transition-all disabled:opacity-50 cursor-pointer shadow-sm"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
};
