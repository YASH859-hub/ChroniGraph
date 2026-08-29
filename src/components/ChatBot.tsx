import React, { useState, useRef, useEffect } from 'react';
import { Bot, X, Send, User, Loader2, Minus } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export function ChatBot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    const newMessages: ChatMessage[] = [...messages, { role: 'user', text: userMessage }];
    setMessages(newMessages);
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          history: messages,
          message: userMessage,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to get response');
      }

      const data = await response.json();
      setMessages((prev) => [...prev, { role: 'model', text: data.text }]);
    } catch (error) {
      console.error(error);
      setMessages((prev) => [
        ...prev,
        { role: 'model', text: 'Sorry, I encountered an error while processing your request.' },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Floating Action Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-50 bg-[#3D8B7A] text-white p-4 rounded-full shadow-lg hover:bg-[#2c6559] hover:shadow-xl transition-all duration-300 flex items-center justify-center animate-in fade-in zoom-in"
          aria-label="Open clinical assistant"
        >
          <Bot size={24} />
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 z-50 w-full max-w-[400px] h-[600px] max-h-[calc(100vh-48px)] flex flex-col bg-[var(--bg-surface)] border border-[var(--border-ui)] rounded-[16px] shadow-2xl overflow-hidden animate-in slide-in-from-bottom-8 fade-in duration-300">
          {/* Header */}
          <div className="bg-[#14201C] text-white px-5 py-4 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
              <div className="bg-[#3D8B7A] p-2 rounded-full">
                <Bot size={18} />
              </div>
              <div>
                <h3 className="font-brand font-medium leading-none mb-1">Clinical Co-pilot</h3>
                <div className="text-[10px] text-[#3D8B7A] uppercase font-bold tracking-widest flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#3D8B7A] animate-pulse" />
                  Gemini AI Online
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 text-white/60">
              <button
                onClick={() => setIsOpen(false)}
                className="hover:text-white p-1 transition-colors"
                aria-label="Close chat"
              >
                <Minus size={20} />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-5 space-y-6 bg-[var(--bg-main)]">
            {messages.length === 0 && (
              <div className="text-center text-[var(--text-muted)] mt-10">
                <div className="w-12 h-12 bg-[var(--bg-surface)] border border-[var(--border-ui)] rounded-full flex items-center justify-center mx-auto mb-4">
                  <Bot size={24} className="text-[#6C63D9]" />
                </div>
                <h4 className="font-brand font-medium text-[var(--text-primary)] mb-2">Welcome to ChroniGraph AI</h4>
                <p className="text-sm">I can help you analyze medical cases, explain complex interactions, or navigate the knowledge base.</p>
              </div>
            )}

            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${msg.role === 'user' ? 'bg-[#3D8B7A] text-white' : 'bg-[#6C63D9]/10 border border-[#6C63D9]/30 text-[#6C63D9]'}`}>
                  {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
                </div>
                <div
                  className={`px-4 py-3 rounded-[12px] max-w-[80%] ${
                    msg.role === 'user'
                      ? 'bg-[#3D8B7A] text-white rounded-tr-none'
                      : 'bg-[var(--bg-surface)] border border-[var(--border-ui)] text-[var(--text-primary)] rounded-tl-none'
                  }`}
                >
                  {msg.role === 'user' ? (
                    <div className="text-sm whitespace-pre-wrap">{msg.text}</div>
                  ) : (
                    <div className="text-sm prose prose-sm dark:prose-invert max-w-none prose-p:leading-relaxed prose-pre:bg-[var(--bg-main)] prose-pre:border prose-pre:border-[var(--border-ui)] prose-headings:font-brand">
                      <ReactMarkdown>{msg.text}</ReactMarkdown>
                    </div>
                  )}
                </div>
              </div>
            ))}
            
            {isLoading && (
              <div className="flex gap-3 flex-row">
                <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 bg-[#6C63D9]/10 border border-[#6C63D9]/30 text-[#6C63D9]">
                  <Loader2 size={16} className="animate-spin" />
                </div>
                <div className="px-4 py-3 rounded-[12px] rounded-tl-none bg-[var(--bg-surface)] border border-[var(--border-ui)] text-[var(--text-muted)] text-sm flex items-center">
                  Thinking...
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="p-4 bg-[var(--bg-surface)] border-t border-[var(--border-ui)] shrink-0">
            <form onSubmit={handleSubmit} className="relative flex items-center">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about a case or clinical rule..."
                className="w-full bg-[var(--bg-main)] border border-[var(--border-ui)] text-[var(--text-primary)] placeholder-[var(--text-muted)] text-sm rounded-[10px] pl-4 pr-12 py-3 focus:outline-none focus:border-[#3D8B7A] focus:ring-1 focus:ring-[#3D8B7A] transition-all"
                disabled={isLoading}
              />
              <button
                type="submit"
                disabled={!input.trim() || isLoading}
                className="absolute right-2 p-1.5 bg-[#3D8B7A] text-white rounded-[6px] hover:bg-[#2c6559] disabled:opacity-50 disabled:hover:bg-[#3D8B7A] transition-colors"
                aria-label="Send message"
              >
                <Send size={16} />
              </button>
            </form>
            <div className="text-center mt-2 text-[9px] text-[var(--text-muted)] uppercase tracking-wider font-bold">
              AI-generated clinical reasoning. Not medical advice.
            </div>
          </div>
        </div>
      )}
    </>
  );
}
