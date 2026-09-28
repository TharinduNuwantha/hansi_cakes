import React, { useState } from 'react';
import { MessageSquare, X, Send } from 'lucide-react';

const ChatWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{text: string, sender: 'user' | 'bot'}[]>([
    { text: "Hi! Welcome to Hansi Cakes. How can we help you today?", sender: 'bot' }
  ]);
  const [input, setInput] = useState('');

  const quickOptions = [
    "Help me choose a cake",
    "Delivery information",
    "Order support",
    "Custom cake"
  ];

  const handleSend = (text: string) => {
    if (!text.trim()) return;
    
    setMessages(prev => [...prev, { text, sender: 'user' }]);
    setInput('');
    
    // Simulate bot response
    setTimeout(() => {
      setMessages(prev => [...prev, { 
        text: "Thanks for your message. This is a demo chat, but in a real app, I'd connect you to our support team or answer your question instantly!", 
        sender: 'bot' 
      }]);
    }, 1000);
  };

  return (
    <div className="fixed bottom-24 right-6 z-50">
      {isOpen ? (
        <div className="bg-white rounded-2xl shadow-2xl w-80 sm:w-96 overflow-hidden flex flex-col h-[500px] border border-brand-rose/20">
          <div className="bg-brand-blush p-4 flex justify-between items-center">
            <div>
              <h3 className="font-heading font-semibold text-brand-brown">Hansi Cakes Support</h3>
              <p className="text-xs text-brand-brown/70">We typically reply in a few minutes</p>
            </div>
            <button onClick={() => setIsOpen(false)} className="text-brand-brown hover:bg-white/30 p-1 rounded-full transition-colors">
              <X size={20} />
            </button>
          </div>
          
          <div className="flex-grow p-4 overflow-y-auto bg-brand-softwhite flex flex-col space-y-3">
            {messages.map((msg, i) => (
              <div key={i} className={`max-w-[80%] p-3 rounded-2xl \${msg.sender === 'user' ? 'bg-brand-strawberry text-white self-end rounded-br-sm' : 'bg-white border border-brand-rose/20 text-brand-charcoal self-start rounded-bl-sm'}`}>
                <p className="text-sm">{msg.text}</p>
              </div>
            ))}
            {messages.length === 1 && (
              <div className="flex flex-wrap gap-2 mt-4">
                {quickOptions.map((opt, i) => (
                  <button 
                    key={i}
                    onClick={() => handleSend(opt)}
                    className="text-xs bg-white border border-brand-rose text-brand-strawberry px-3 py-1.5 rounded-full hover:bg-brand-rose/10 transition-colors"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            )}
          </div>
          
          <div className="p-3 bg-white border-t border-brand-rose/20">
            <form 
              onSubmit={(e) => { e.preventDefault(); handleSend(input); }}
              className="flex items-center space-x-2"
            >
              <input 
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type your message..."
                className="flex-grow bg-brand-softwhite border-none rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-brand-strawberry"
              />
              <button 
                type="submit"
                className="bg-brand-strawberry text-white p-2 rounded-full hover:bg-brand-strawberry/90 transition-colors"
              >
                <Send size={18} className="ml-0.5" />
              </button>
            </form>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setIsOpen(true)}
          className="bg-white border border-brand-rose/30 text-brand-strawberry p-4 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center group relative overflow-hidden"
          aria-label="Open chat"
        >
          <span className="absolute inset-0 bg-brand-blush/20 transform scale-0 group-hover:scale-100 transition-transform rounded-full"></span>
          <MessageSquare size={28} className="relative z-10" />
        </button>
      )}
    </div>
  );
};

export default ChatWidget;
