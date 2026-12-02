import React, { useState, useEffect } from 'react';
import { X, MessageCircle, Sparkles } from 'lucide-react';
import { siteConfig } from '../../types';

const WHATSAPP_NUMBER = siteConfig.phone.replace(/\D/g, '');

export function WhatsAppButton() {
  const [showMenu, setShowMenu] = useState(false);
  const [hasContext, setHasContext] = useState(false);
  const [contextMessage, setContextMessage] = useState('');

  useEffect(() => {
    const stored = sessionStorage.getItem('whatsapp_context');
    if (stored) {
      setHasContext(true);
      setContextMessage(stored);
    }
  }, []);

  const defaultMessage = encodeURIComponent('Hello FRIPET Fashion,\nI would like to make an enquiry about a custom outfit.');
  const contextUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(contextMessage)}`;
  const newChatUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${defaultMessage}`;

  const clearContext = () => {
    sessionStorage.removeItem('whatsapp_context');
    setHasContext(false);
    setContextMessage('');
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Menu */}
      {showMenu && (
        <div className="absolute bottom-16 right-0 w-72 bg-white rounded-2xl shadow-2xl border border-neutral-100 overflow-hidden animate-fade-in-up">
          <div className="p-4 bg-green-500 text-white">
            <h3 className="font-semibold text-sm">Chat with us on WhatsApp</h3>
            <p className="text-xs text-green-100 mt-0.5">We typically reply within minutes</p>
          </div>
          <div className="p-2">
            {hasContext && (
              <a href={contextUrl} target="_blank" rel="noopener noreferrer" onClick={() => setShowMenu(false)}
                className="flex items-center gap-3 p-3 rounded-xl hover:bg-neutral-50 transition-colors group">
                <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                  <MessageCircle className="w-5 h-5 text-green-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-neutral-900">Continue Conversation</p>
                  <p className="text-xs text-neutral-500 truncate">Pick up where you left off</p>
                </div>
              </a>
            )}
            <a href={newChatUrl} target="_blank" rel="noopener noreferrer" onClick={() => { setShowMenu(false); clearContext(); }}
              className="flex items-center gap-3 p-3 rounded-xl hover:bg-neutral-50 transition-colors group">
              <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                <Sparkles className="w-5 h-5 text-green-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-neutral-900">Start New Chat</p>
                <p className="text-xs text-neutral-500">Begin a new conversation</p>
              </div>
            </a>
            {hasContext && (
              <button onClick={clearContext}
                className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-neutral-50 transition-colors text-left">
                <div className="w-10 h-10 rounded-full bg-neutral-100 flex items-center justify-center flex-shrink-0">
                  <X className="w-5 h-5 text-neutral-500" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-neutral-700">Clear Context</p>
                  <p className="text-xs text-neutral-400">Remove saved conversation</p>
                </div>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Button */}
      <button
        onClick={() => setShowMenu(!showMenu)}
        className="relative group"
        aria-label="Chat on WhatsApp"
      >
        <span className="absolute inset-0 rounded-full bg-green-500 animate-ping opacity-25" />
        <div className={`relative w-14 h-14 rounded-full flex items-center justify-center shadow-lg transition-all hover:scale-110 ${showMenu ? 'bg-neutral-900' : 'bg-green-500 hover:bg-green-600'}`}>
          {showMenu ? (
            <X className="w-6 h-6 text-white" />
          ) : (
            <svg className="w-7 h-7 text-white" fill="currentColor" viewBox="0 0 24 24">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.433-9.884 9.884-9.884 2.638.001 5.121 1.029 6.988 2.896a9.827 9.827 0 012.893 6.994c-.003 5.451-4.436 9.886-9.881 9.896m8.412-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
            </svg>
          )}
        </div>
        {!showMenu && hasContext && (
          <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-gold-500 border-2 border-white" />
        )}
      </button>
    </div>
  );
}

export function setWhatsAppContext(message: string) {
  sessionStorage.setItem('whatsapp_context', message);
}
