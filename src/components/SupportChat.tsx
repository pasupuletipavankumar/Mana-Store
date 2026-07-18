import React, { useState } from 'react';
import { useApp } from '../context/AppContext.js';
import { MessageSquare, Phone, Send, X, HelpCircle, FileText } from 'lucide-react';

interface ChatMessage {
  sender: 'user' | 'bot';
  text: string;
  time: string;
}

export const SupportChat: React.FC = () => {
  const { user, token, createSupportTicket, showToast } = useApp();
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'chat' | 'ticket' | 'faq'>('chat');
  
  // Simulated chat messages
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    { sender: 'bot', text: 'Namaste! Welcome to Mana Store Support. How can we help you skip the queue today?', time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
  ]);
  const [userInput, setUserInput] = useState('');

  // Ticket Form States
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const toggleOpen = () => setIsOpen(!isOpen);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userInput.trim()) return;

    const userMsg: ChatMessage = {
      sender: 'user',
      text: userInput,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChatMessages((prev) => [...prev, userMsg]);
    setUserInput('');

    // Simulated auto bot answer based on keywords
    setTimeout(() => {
      let botResponse = "I have received your message. A shopkeeper at Mana Store will reply to you shortly. You can also raise a formal support ticket from the 'Support Ticket' tab.";
      const textLower = userInput.toLowerCase();

      if (textLower.includes('pack') || textLower.includes('ready')) {
        botResponse = "Your order packing status is updated in real-time. Once the status shows 'Packed' or 'Ready for Pickup', you can visit the store to collect it!";
      } else if (textLower.includes('pay') || textLower.includes('upi') || textLower.includes('qr')) {
        botResponse = "We accept secure payments via dynamic UPI QR Codes, GPay, PhonePe, and Paytm. All orders are verified instantly.";
      } else if (textLower.includes('return') || textLower.includes('refund')) {
        botResponse = "If any items are unavailable or defective, the shopkeeper will resolve it at the collection counter, or initiate an instant refund.";
      } else if (textLower.includes('time') || textLower.includes('open')) {
        botResponse = "Mana Store is open from 7:00 AM to 10:00 PM every day, including Sundays and public holidays!";
      }

      setChatMessages((prev) => [
        ...prev,
        {
          sender: 'bot',
          text: botResponse,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    }, 1000);
  };

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) {
      showToast('Please login to submit a support ticket.', 'info');
      return;
    }
    if (!subject.trim() || !message.trim()) {
      showToast('Please fill out all fields.', 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      await createSupportTicket(subject, message);
      setSubject('');
      setMessage('');
      setActiveTab('chat');
    } catch (err) {
      // Handled in context
    } finally {
      setIsSubmitting(false);
    }
  };

  const faqs = [
    { q: "How does the smart queue work?", a: "Add items to your cart, complete the online UPI payment, and wait. The shopkeeper packs your items. Once the status says 'Packed' or 'Ready for Pickup', visit the store to collect your bag. Zero waiting in queues!" },
    { q: "What if an item is out of stock?", a: "The store updates its inventory in real-time. If an item becomes unavailable after placement, we will issue a cash refund or replacement directly at the pickup counter." },
    { q: "Is online payment safe?", a: "Yes, we generate dynamic UPI QR codes and support direct redirects to trusted wallets like GPay, Paytm, and PhonePe." },
    { q: "Can I cancel my order?", a: "Orders can be cancelled before they are accepted by the shopkeeper. Please call the shop directly for urgent changes." }
  ];

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      {/* support card toggle */}
      {isOpen ? (
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-100 dark:border-gray-700/60 w-80 md:w-96 h-[500px] flex flex-col mb-4 overflow-hidden animate-fade-in">
          {/* Header */}
          <div className="bg-emerald-600 p-4 text-white flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5" />
              <div>
                <h4 className="font-bold text-sm">Mana Store Helpdesk</h4>
                <p className="text-[10px] text-emerald-100 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  Shopkeepers Online
                </p>
              </div>
            </div>
            <button
              onClick={toggleOpen}
              className="p-1 hover:bg-emerald-700 rounded-full transition-colors"
              aria-label="Close Helpdesk"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Quick Action Navigation */}
          <div className="flex bg-gray-50 dark:bg-gray-900 border-b border-gray-100 dark:border-gray-700">
            <button
              onClick={() => setActiveTab('chat')}
              className={`flex-1 py-2 text-xs font-semibold border-b-2 text-center transition-colors ${
                activeTab === 'chat'
                  ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400'
                  : 'border-transparent text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
              }`}
            >
              Live Chat
            </button>
            <button
              onClick={() => setActiveTab('ticket')}
              className={`flex-1 py-2 text-xs font-semibold border-b-2 text-center transition-colors ${
                activeTab === 'ticket'
                  ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400'
                  : 'border-transparent text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
              }`}
            >
              Raise Ticket
            </button>
            <button
              onClick={() => setActiveTab('faq')}
              className={`flex-1 py-2 text-xs font-semibold border-b-2 text-center transition-colors ${
                activeTab === 'faq'
                  ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400'
                  : 'border-transparent text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
              }`}
            >
              FAQs
            </button>
          </div>

          {/* Body */}
          <div className="flex-grow p-4 overflow-y-auto bg-gray-50 dark:bg-gray-900/50">
            {activeTab === 'chat' && (
              <div className="flex flex-col h-full">
                {/* Messages list */}
                <div className="flex-grow overflow-y-auto flex flex-col gap-3 mb-2 pr-1">
                  {chatMessages.map((msg, i) => (
                    <div
                      key={i}
                      className={`flex flex-col max-w-[85%] ${
                        msg.sender === 'user' ? 'self-end items-end' : 'self-start items-start'
                      }`}
                    >
                      <div
                        className={`p-3 rounded-2xl text-xs ${
                          msg.sender === 'user'
                            ? 'bg-emerald-600 text-white rounded-br-none'
                            : 'bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 border border-gray-100 dark:border-gray-700/50 rounded-bl-none'
                        }`}
                      >
                        {msg.text}
                      </div>
                      <span className="text-[9px] text-gray-400 mt-0.5 px-1">{msg.time}</span>
                    </div>
                  ))}
                </div>

                {/* Input Form */}
                <form onSubmit={handleSendMessage} className="flex gap-2 mt-auto">
                  <input
                    type="text"
                    placeholder="Type your question..."
                    value={userInput}
                    onChange={(e) => setUserInput(e.target.value)}
                    className="flex-grow bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-xs px-3 py-2 rounded-xl focus:outline-hidden focus:border-emerald-500 dark:text-gray-100"
                  />
                  <button
                    type="submit"
                    className="bg-emerald-600 hover:bg-emerald-700 text-white p-2 rounded-xl transition-colors"
                    aria-label="Send Message"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </div>
            )}

            {activeTab === 'ticket' && (
              <form onSubmit={handleCreateTicket} className="flex flex-col gap-3 h-full">
                {!token ? (
                  <div className="text-center py-8">
                    <HelpCircle className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-xs text-gray-500">Please sign in to submit a direct support ticket.</p>
                  </div>
                ) : (
                  <>
                    <h5 className="text-xs font-bold text-gray-700 dark:text-gray-300">File a support ticket</h5>
                    <div>
                      <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1">
                        Subject
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. UPI Verification / Order Delayed"
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-xs px-3 py-2 rounded-xl focus:outline-hidden focus:border-emerald-500 dark:text-gray-100"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1">
                        Detailed Query
                      </label>
                      <textarea
                        rows={4}
                        placeholder="Please describe your issue in detail..."
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-xs px-3 py-2 rounded-xl focus:outline-hidden focus:border-emerald-500 dark:text-gray-100 resize-none"
                        required
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="mt-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white py-2.5 rounded-xl text-xs font-bold shadow-md hover:shadow-lg transition-all"
                    >
                      {isSubmitting ? 'Submitting...' : 'Submit Ticket'}
                    </button>
                  </>
                )}
              </form>
            )}

            {activeTab === 'faq' && (
              <div className="flex flex-col gap-3">
                <h5 className="text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">Frequently Asked Questions</h5>
                {faqs.map((faq, i) => (
                  <details
                    key={i}
                    className="group bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 p-3 rounded-xl transition-all"
                  >
                    <summary className="text-xs font-bold text-gray-800 dark:text-gray-200 cursor-pointer list-none flex items-center justify-between">
                      {faq.q}
                      <span className="text-gray-400 group-open:rotate-180 transition-transform">+</span>
                    </summary>
                    <p className="text-[11px] leading-relaxed text-gray-500 dark:text-gray-400 mt-2 pt-2 border-t border-gray-50 dark:border-gray-700">
                      {faq.a}
                    </p>
                  </details>
                ))}
              </div>
            )}
          </div>

          {/* Quick Call details */}
          <div className="p-3 bg-white dark:bg-gray-800 border-t border-gray-100 dark:border-gray-700 flex items-center justify-around text-xs font-semibold">
            <a
              href="tel:8688178286"
              className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 hover:underline"
            >
              <Phone className="w-3.5 h-3.5" /> Call Shop
            </a>
            <span className="text-gray-300">|</span>
            <a
              href="https://wa.me/918688178286"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 hover:underline"
            >
              <FileText className="w-3.5 h-3.5" /> WhatsApp Shop
            </a>
          </div>
        </div>
      ) : null}

      <button
        id="support-chat-fab"
        onClick={toggleOpen}
        className="bg-emerald-600 hover:bg-emerald-700 text-white p-4 rounded-full shadow-2xl hover:scale-105 transition-all flex items-center justify-center pointer-events-auto"
        aria-label="Open support desk"
      >
        {isOpen ? <X className="w-6 h-6" /> : <MessageSquare className="w-6 h-6 animate-pulse" />}
      </button>
    </div>
  );
};
