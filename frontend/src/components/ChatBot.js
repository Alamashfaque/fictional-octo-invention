import React, { useState, useRef, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { MessageCircle, X, Send } from 'lucide-react';
import api from '../utils/api';
import { v4 as uuidv4 } from 'uuid';

const ChatBot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [sessionId] = useState(() => uuidv4());
  const messagesEndRef = useRef(null);
  const { language } = useLanguage();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (isOpen && messages.length === 0) {
      const welcomeMessage = {
        role: 'assistant',
        content: language === 'ar'
          ? 'مرحباً! أنا مساعدك الافتراضي. كيف يمكنني مساعدتك اليوم؟'
          : 'Hello! I am your virtual assistant. How can I help you today?'
      };
      setMessages([welcomeMessage]);
    }
  }, [isOpen, language]);

  const sendMessage = async () => {
    if (!input.trim()) return;

    const userMessage = { role: 'user', content: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const response = await api.post('/chat', {
        message: input,
        language,
        session_id: sessionId
      });

      const assistantMessage = {
        role: 'assistant',
        content: response.data.response
      };
      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Chat error:', error);
      const errorMessage = {
        role: 'assistant',
        content: language === 'ar'
          ? 'عذراً، حدث خطأ. يرجى المحاولة مرة أخرى.'
          : 'Sorry, an error occurred. Please try again.'
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <>
      {!isOpen && (
        <Button
          onClick={() => setIsOpen(true)}
          data-testid="chatbot-open-btn"
          className="fixed bottom-6 end-6 w-14 h-14 rounded-full bg-qatar-maroon hover:bg-qatar-maroon-dark text-white shadow-2xl z-50 flex items-center justify-center"
        >
          <MessageCircle className="w-6 h-6" />
        </Button>
      )}

      {isOpen && (
        <div
          data-testid="chatbot-window"
          className="fixed bottom-6 end-6 w-96 h-[500px] bg-white dark:bg-[#121212] rounded-lg shadow-2xl z-50 flex flex-col border border-gray-200 dark:border-white/10"
        >
          <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-white/10 bg-qatar-maroon text-white rounded-t-lg">
            <div className="flex items-center space-x-2 rtl:space-x-reverse">
              <MessageCircle className="w-5 h-5" />
              <span className={`font-semibold ${language === 'ar' ? 'font-cairo' : 'font-space'}`}>
                {language === 'ar' ? 'المساعد الافتراضي' : 'Virtual Assistant'}
              </span>
            </div>
            <Button
              onClick={() => setIsOpen(false)}
              data-testid="chatbot-close-btn"
              variant="ghost"
              size="icon"
              className="text-white hover:bg-qatar-maroon-dark"
            >
              <X className="w-5 h-5" />
            </Button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex ${
                  message.role === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                <div
                  className={`max-w-[80%] rounded-lg p-3 ${
                    message.role === 'user'
                      ? 'bg-qatar-maroon text-white'
                      : 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white'
                  }`}
                >
                  {message.content}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-gray-100 dark:bg-gray-800 rounded-lg p-3">
                  <div className="flex space-x-2">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="p-4 border-t border-gray-200 dark:border-white/10">
            <div className="flex space-x-2 rtl:space-x-reverse">
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder={language === 'ar' ? 'اكتب رسالتك...' : 'Type your message...'}
                disabled={loading}
                data-testid="chatbot-input"
                className="flex-1"
              />
              <Button
                onClick={sendMessage}
                disabled={loading || !input.trim()}
                data-testid="chatbot-send-btn"
                className="bg-qatar-maroon hover:bg-qatar-maroon-dark text-white"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ChatBot;