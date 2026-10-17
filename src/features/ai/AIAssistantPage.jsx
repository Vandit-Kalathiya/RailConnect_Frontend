import { ConfirmDialog } from '../../components/ui/ConfirmDialog.jsx';
import { useState, useEffect, useRef } from "react";


import { useNotification } from "../../context/useNotification.js";
import { useAuth } from "../../context/useAuth.js";
import { aiService } from '../../services/api/ai.service.js';
import { ENV_CONFIG } from '../../config/env.config.js';
import { AIChatSidebar } from './components/AIChatSidebar.jsx';
import { AIChatMessage } from './components/AIChatMessage.jsx';
import { AIChatInput } from './components/AIChatInput.jsx';
import { Bot, PanelLeft, RotateCcw } from "lucide-react";

export const AIAssistantPage = () => {


  const { showToast } = useNotification();
  const { isAuthenticated } = useAuth();

  // Sessions and Active Chat State
  const [confirmClear, setConfirmClear] = useState(false);
  const [sessions, setSessions] = useState([]);
  const [activeSessionId, setActiveSessionId] = useState(null);
  const [searchHistoryTerm, setSearchHistoryTerm] = useState('');
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isMobileHistoryOpen, setIsMobileHistoryOpen] = useState(false);

  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  // Initialize and load sessions from storage / server
  useEffect(() => {
    const loadSessions = async () => {
      const localSessions = aiService.getChatSessions();
      let initialSessions = localSessions && localSessions.length > 0 ? localSessions : [aiService.createNewSession()];

      if (isAuthenticated && ENV_CONFIG.USE_LIVE_BACKEND) {
        try {
          const res = await aiService.getConversations();
          const remoteList = res?.data || res;
          if (Array.isArray(remoteList) && remoteList.length > 0) {
            initialSessions = remoteList.map((item, idx) => ({
              id: item.id || item.conversationId || `conv-${idx}`,
              title: item.title || item.firstMessage?.substring(0, 36) || `Enquiry #${idx + 1}`,
              category: item.category || 'GENERAL',
              timestamp: item.timestamp || item.updatedAt || 'Recent',
              messages: Array.isArray(item.messages) && item.messages.length > 0
                ? item.messages
                : [
                    {
                      id: `m-${item.id || idx}`,
                      sender: 'AI',
                      text: item.lastMessage || "Hello! I'm **RailConnect Copilot**, your dedicated AI travel assistant.",
                      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                      meta: null
                    }
                  ]
            }));
          }
        } catch (err) {
          console.warn('Could not fetch server-side conversations, using local history:', err);
        }
      }

      setSessions(initialSessions);
      if (initialSessions.length > 0) {
        setActiveSessionId(initialSessions[0].id);
      }
    };

    loadSessions();
  }, [isAuthenticated]);

  const saveUpdatedSessions = (newSessions) => {
    setSessions(newSessions);

  };

  useEffect(() => { if (sessions.length) aiService.saveChatSessions(sessions); }, [sessions]);

  const activeSession = sessions.find((s) => s.id === activeSessionId) || sessions[0];

  // Auto-scroll to bottom of chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeSession?.messages, isTyping]);

  // Create New Chat
  const handleCreateNewChat = () => {
    const newSession = aiService.createNewSession();
    const updated = [newSession, ...sessions];
    saveUpdatedSessions(updated);
    setActiveSessionId(newSession.id);
    setInputValue('');
    setIsMobileHistoryOpen(false);
    showToast('info', 'New Conversation', 'Started fresh travel intelligence thread.');
  };

  // Delete a Chat Session
  const handleDeleteSession = (e, sessionId) => {
    e.stopPropagation();
    const filtered = sessions.filter((s) => s.id !== sessionId);
    if (filtered.length === 0) {
      const fresh = aiService.createNewSession();
      saveUpdatedSessions([fresh]);
      setActiveSessionId(fresh.id);
    } else {
      saveUpdatedSessions(filtered);
      if (activeSessionId === sessionId) {
        setActiveSessionId(filtered[0].id);
      }
    }
    showToast('info', 'Conversation Deleted', 'Chat history thread removed.');
  };

  // Clear All Sessions
  const handleClearAllHistory = () => {
    {
      const fresh = aiService.createNewSession();
      saveUpdatedSessions([fresh]);
      setActiveSessionId(fresh.id);
      setIsMobileHistoryOpen(false);
      setConfirmClear(false);
      showToast('info', 'History cleared', 'Conversation history on this device has been cleared.');
    }
  };

  // Send User Message
  const handleSendMessage = async (textOverride) => {
    const text = (textOverride || inputValue).trim();
    if (!text || isTyping || !activeSession) return;

    const timeString = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg = {
      id: `msg-${Date.now()}`,
      sender: 'USER',
      text,
      timestamp: timeString
    };

    // Auto-update session title if default
    let sessionTitle = activeSession.title;
    if (sessionTitle === 'New Travel Enquiry' || sessionTitle.startsWith('New')) {
      sessionTitle = text.length > 36 ? text.substring(0, 36) + '...' : text;
    }

    const updatedMessages = [...(activeSession.messages || []), userMsg];
    const updatedSession = {
      ...activeSession,
      title: sessionTitle,
      timestamp: 'Just now',
      messages: updatedMessages
    };

    const updatedSessionsList = sessions.map((s) => (s.id === activeSession.id ? updatedSession : s));
    saveUpdatedSessions(updatedSessionsList);
    setInputValue('');
    setIsTyping(true);

    // Call AI inference service with conversationId
    try {
      const res = await aiService.queryCopilot(text, activeSession.id);
      setIsTyping(false);

      const aiMsg = {
        id: `ai-${Date.now()}`,
        sender: 'AI',
        text: res.data?.reply || 'No reply was returned. Please try again.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        trainPayload: res.data?.trainPayload,
        probabilityGauge: res.data?.probabilityGauge,
        toolsExecuted: res.data?.toolsExecuted || [],
        followUps: res.data?.followUps || [],
        meta: res.data?.meta || null
      };

      const finalSession = {
        ...updatedSession,
        messages: [...updatedMessages, aiMsg]
      };

      setSessions(current => current.map(s => s.id === activeSession.id ? finalSession : s));
    } catch {
      setIsTyping(false);
      const fallbackMsg = {
        id: `ai-${Date.now()}`,
        sender: 'AI',
        text: 'The assistant is temporarily unavailable. Please try again, or use train search to check availability.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        meta: null
      };

      const finalSession = {
        ...updatedSession,
        messages: [...updatedMessages, fallbackMsg]
      };
      setSessions(current => current.map(s => s.id === activeSession.id ? finalSession : s));
    }
  };

  return (
    <div className="w-full h-full flex-1 min-h-0 flex flex-col max-w-7xl mx-auto px-2 sm:px-4 lg:px-6 pt-1.5 pb-20 md:py-3 overflow-hidden">
      <ConfirmDialog isOpen={confirmClear} onClose={() => setConfirmClear(false)} onConfirm={handleClearAllHistory} title="Clear conversation history?" description="This removes the saved conversations on this device. This cannot be undone." confirmLabel="Clear history" />
      {/* Workspace Full-Height Container */}
      <div className="flex-1 min-h-0 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl sm:rounded-3xl shadow-sm overflow-hidden flex flex-col lg:grid lg:grid-cols-12 relative h-full transition-colors">
        {/* Desktop Sidebar Panel */}
        <div className="hidden lg:flex lg:col-span-4 xl:col-span-3 border-r border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/90 flex-col justify-between h-full min-h-0">
          <AIChatSidebar
            sessions={sessions}
            activeSessionId={activeSession?.id}
            onSelectSession={setActiveSessionId}
            onCreateNewChat={handleCreateNewChat}
            onDeleteSession={handleDeleteSession}
            onClearAllHistory={() => setConfirmClear(true)}
            searchHistoryTerm={searchHistoryTerm}
            setSearchHistoryTerm={setSearchHistoryTerm}
            isMobile={false}
          />
        </div>

        {/* Mobile History Drawer */}
        {isMobileHistoryOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
              onClick={() => setIsMobileHistoryOpen(false)}
            />
            <div className="relative w-80 max-w-full bg-white dark:bg-slate-900 h-full shadow-2xl flex flex-col z-10 animate-slide-right">
              <AIChatSidebar
                sessions={sessions}
                activeSessionId={activeSession?.id}
                onSelectSession={setActiveSessionId}
                onCreateNewChat={handleCreateNewChat}
                onDeleteSession={handleDeleteSession}
                onClearAllHistory={() => setConfirmClear(true)}
                searchHistoryTerm={searchHistoryTerm}
                setSearchHistoryTerm={setSearchHistoryTerm}
                isMobile={true}
                onCloseMobile={() => setIsMobileHistoryOpen(false)}
              />
            </div>
          </div>
        )}

        {/* Main Chat Workspace */}
        <div className="flex-1 lg:col-span-8 xl:col-span-9 flex flex-col h-full min-h-0 bg-slate-50/30 dark:bg-slate-950/40">
          {/* Active Conversation Top Toolbar */}
          <div className="shrink-0 px-4 sm:px-6 py-3 bg-white dark:bg-slate-900 border-b border-slate-200/90 dark:border-slate-800 flex items-center justify-between gap-3 shadow-2xs">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setIsMobileHistoryOpen(true)}
                className="lg:hidden p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors border border-slate-200 dark:border-slate-700 shrink-0"
                title="Open Chat History"
              >
                <PanelLeft className="w-4 h-4" />
              </button>

              <div className="min-w-0">
                <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate">
                  {activeSession?.title || 'Travel Intelligence Enquiry'}
                </h3>
                <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  Active PRS Session • {activeSession?.messages?.length || 0} messages
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCreateNewChat}
                className="p-1.5 sm:px-3 sm:py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">New Thread</span>
              </button>
            </div>
          </div>

          {/* Messages Scroll Area */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 min-h-0">
            {activeSession?.messages?.map((msg) => (
              <AIChatMessage
                key={msg.id}
                message={msg}
                onQuickQuery={handleSendMessage}
              />
            ))}

            {/* AI Typing Indicator */}
            {isTyping && (
              <div className="flex gap-3 items-center text-xs text-slate-500 dark:text-slate-400 animate-pulse">
                <div className="w-7 h-7 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-blue-600 dark:text-blue-400 shadow-xs">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-4 py-2.5 rounded-2xl flex items-center gap-1.5 shadow-2xs">
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-600 dark:bg-blue-400 animate-bounce"></div>
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-600 dark:bg-blue-400 animate-bounce [animation-delay:0.2s]"></div>
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-600 dark:bg-blue-400 animate-bounce [animation-delay:0.4s]"></div>
                  <span className="ml-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    Querying PRS Gateway & ML Forecaster...
                  </span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Chat Input Bar */}
          <AIChatInput
            inputValue={inputValue}
            setInputValue={setInputValue}
            onSendMessage={handleSendMessage}
            isTyping={isTyping}
            textareaRef={textareaRef}
          />
        </div>
      </div>
    </div>
  );
};
