import { useState, useRef, useEffect } from "react";
import { useUI } from "../../context/useUI.js";
import { aiService } from '../../services/api/aiService.js';
import { Modal } from '../../components/ui/Modal.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Sparkles, Send, User, Loader2, Lightbulb } from "lucide-react";

export const AIAssistantModal = () => {
  const { isAICopilotOpen, setIsAICopilotOpen } = useUI();
  const [messages, setMessages] = useState([
    {
      id: 'm-1',
      sender: 'AI',
      text: "Hello! I'm RailConnect Copilot, your intelligent travel assistant. Ask me about train routes, seat confirmation chances, Tatkal timings, or meal options.",
      time: 'Just now'
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSend = async (textToSend) => {
    const text = textToSend || inputValue;
    if (!text.trim()) return;

    const userMsg = {
      id: crypto.randomUUID(),
      sender: 'USER',
      text: text.trim(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputValue('');
    setIsTyping(true);

    try {
      const res = await aiService.queryCopilot(text);
      setIsTyping(false);
      const reply = {
          id: crypto.randomUUID(),
          sender: 'AI',
          text: res.data?.reply || 'No response was returned. Please try again.',
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
      setMessages(prev => [...prev, reply]);
    } catch {
      setIsTyping(false);
      const reply = {
          id: crypto.randomUUID(),
          sender: 'AI',
          text: "The assistant is unavailable right now. Please try again or use train search for current availability.",
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
      setMessages(prev => [...prev, reply]);
    }
  };

  const samplePrompts = [
    'Fastest train from Ahmedabad to Mumbai?',
    'What is the Tatkal booking window time?',
    'Will my WL 18 ticket get confirmed on Gujarat Mail?',
    'How do I claim a refund?'
  ];

  return (
    <Modal
      isOpen={isAICopilotOpen}
      onClose={() => setIsAICopilotOpen(false)}
      title="RailConnect Copilot AI"
      subtitle="Intelligent route optimization, waitlist forecaster & travel assistant"
      size="lg"
    >
      <div className="space-y-4">
        {/* Chat History Messages Scroll Area */}
        <div
          ref={scrollRef}
          className="h-[340px] overflow-y-auto bg-[var(--surface-sunken)] border border-[var(--border)] rounded-2xl p-4 space-y-3"
        >
          {messages.map((msg) => {
            const isAI = msg.sender === 'AI';
            return (
              <div
                key={msg.id}
                className={`flex items-start gap-2.5 ${isAI ? 'justify-start' : 'justify-end'}`}
              >
                {isAI && (
                  <div className="w-7 h-7 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 text-xs shadow-2xs">
                    <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  </div>
                )}

                <div
                  className={`max-w-[80%] rounded-2xl p-3.5 text-xs leading-relaxed shadow-2xs ${
                    isAI
                      ? 'bg-[var(--card)] text-[var(--card-foreground)] border border-[var(--border)]'
                      : 'bg-[var(--primary)] text-[var(--primary-foreground)] font-medium'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.text}</p>
                  <span
                    className={`block text-[10px] mt-1 text-right ${
                      isAI ? 'text-slate-400' : 'text-blue-200'
                    }`}
                  >
                    {msg.time}
                  </span>
                </div>

                {!isAI && (
                  <div className="w-7 h-7 rounded-xl bg-slate-800 text-white flex items-center justify-center shrink-0 text-xs">
                    <User className="w-3.5 h-3.5" />
                  </div>
                )}
              </div>
            );
          })}

          {isTyping && (
            <div className="flex items-center gap-2 text-xs text-[var(--muted-foreground)] bg-[var(--card)] border border-[var(--border)] w-max p-2.5 rounded-2xl">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-[var(--primary)]" />
              <span>RailConnect Copilot is thinking...</span>
            </div>
          )}
        </div>

        {/* Quick Sample Query Pills */}
        <div className="space-y-1.5">
          <span className="text-[11px] font-bold text-[var(--muted-foreground)] uppercase tracking-wider flex items-center gap-1">
            <Lightbulb className="w-3 h-3 text-[var(--wayfinding)]" /> Suggested Prompts:
          </span>
          <div className="flex flex-wrap gap-1.5">
            {samplePrompts.map((p, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSend(p)}
                className="text-[11px] font-medium bg-[var(--muted)] hover:bg-[var(--accent)] hover:text-[var(--accent-foreground)] text-[var(--foreground)] px-2.5 py-1 rounded-xl transition-colors cursor-pointer border border-[var(--border)]"
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        {/* Prompt Input Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex gap-2 pt-2 border-t border-[var(--border)]"
        >
          <input
            type="text"
            placeholder="Ask about trains, tickets, meal preferences, Tatkal..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            className="flex-1 bg-[var(--surface-sunken)] border border-[var(--border)] text-[var(--foreground)] rounded-xl px-4 py-2.5 text-xs font-medium outline-none focus:border-[var(--primary)] focus:bg-[var(--card)] transition-all"
          />
          <Button
            type="submit"
            variant="primary"
            size="sm"
            disabled={!inputValue.trim() || isTyping}
            rightIcon={<Send className="w-3.5 h-3.5" />}
          >
            Send
          </Button>
        </form>
      </div>
    </Modal>
  );
};
