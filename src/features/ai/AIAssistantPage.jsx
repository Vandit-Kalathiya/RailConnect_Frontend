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
  const [activeSessionId, setActiveSessionId] = useState(() => aiService.getActiveSessionId());
  const [searchHistoryTerm, setSearchHistoryTerm] = useState('');
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [isMobileHistoryOpen,setIsMobileHistoryOpen] = useState(false);

  const isCloudSynced = isAuthenticated && ENV_CONFIG.USE_LIVE_BACKEND;

  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  const loadConversationMessages = async (conversationId) => {
    if (!conversationId || !isCloudSynced) return;
    setIsLoadingMessages(true);
    try {
      const msgRes = await aiService.getConversationMessages(conversationId);
      const rawMessages = msgRes?.data || msgRes;
      const mapped = Array.isArray(rawMessages)
        ? rawMessages.map((m, i) => aiService.mapBackendMessage(m, i))
        : [];
      setSessions((prev) =>
        prev.map((s) =>
          s.id === conversationId
            ? {
                ...s,
                messages: mapped,
                messagesLoaded: true,
                messageCount: mapped.length,
                lastMessage: mapped.length > 0 ? mapped[mapped.length - 1].text : s.lastMessage
              }
            : s
        )
      );
    } catch (err) {
      console.warn('Could not load messages for conversation:', conversationId, err);
      setSessions((prev) =>
        prev.map((s) => (s.id === conversationId ? { ...s, messagesLoaded: true } : s))
      );
    } finally {
      setIsLoadingMessages(false);
    }
  };

  // Initialize and load sessions from storage / server
  useEffect(() => {
    const loadSessions = async () => {
      const localSessions = aiService.getChatSessions();
      const localById = new Map(
        (Array.isArray(localSessions) ? localSessions : []).map((s) => [s.id, s])
      );
      const savedActiveId = aiService.getActiveSessionId();

      if (isCloudSynced) {
        try {
          const res = await aiService.getConversations();
          const remoteList = res?.data || res;
          if (Array.isArray(remoteList) && remoteList.length > 0) {
            const mappedSessions = remoteList.map((item, idx) => {
              const id = item.id || item.conversationId || `conv-${idx}`;
              const localMatch = localById.get(id);
              const serverMessages = Array.isArray(item.messages) && item.messages.length > 0
                ? item.messages.map((m, i) => aiService.mapBackendMessage(m, i))
                : null;
              const cachedMessages = !serverMessages && localMatch?.messages?.length > 0
                ? localMatch.messages
                : [];

              return {
                id,
                title: item.title || `Enquiry #${idx + 1}`,
                category: item.category || 'GENERAL',
                timestamp: aiService.formatConversationTimestamp(item.updatedAt || item.createdAt || item.timestamp),
                lastMessage: item.lastMessage || localMatch?.lastMessage || '',
                messageCount: typeof item.messageCount === 'number' ? item.messageCount : cachedMessages.length,
                messagesLoaded: Boolean(serverMessages),
                isLocalDraft: false,
                messages: serverMessages || cachedMessages
              };
            });

            // Preserve an unsynced local draft if it already has user messages (e.g. offline/transient error)
            const unsyncedDraft = (Array.isArray(localSessions) ? localSessions : []).find(
              (s) => s.isLocalDraft && s.messages?.some((m) => m.sender === 'USER')
            );
            const finalSessions = unsyncedDraft ? [unsyncedDraft, ...mappedSessions] : mappedSessions;

            setSessions(finalSessions);
            const preferred = finalSessions.find((s) => s.id === savedActiveId) || finalSessions[0];
            setActiveSessionId(preferred.id);
            if (!preferred.messagesLoaded && !preferred.isLocalDraft) {
              loadConversationMessages(preferred.id);
            }
            return;
          }

          // Authenticated user with no server conversations yet: keep local draft with user messages if any
          const unsyncedDraft = (Array.isArray(localSessions) ? localSessions : []).find(
            (s) => s.messages?.some((m) => m.sender === 'USER')
          );
          const initial = unsyncedDraft || aiService.createNewSession();
          setSessions([initial]);
          setActiveSessionId(initial.id);
          return;
        } catch (err) {
          console.warn('Could not fetch server-side conversations, using local history:', err);
        }
      }

      const initialSessions = localSessions && localSessions.length > 0
        ? localSessions
        : [aiService.createNewSession()];

      setSessions(initialSessions);
      const preferred = initialSessions.find((s) => s.id === savedActiveId) || initialSessions[0];
      if (preferred) {
        setActiveSessionId(preferred.id);
      }
    };

    loadSessions();
  }, [isCloudSynced]);

  const handleSelectSession = (sessionId) => {
    setActiveSessionId(sessionId);
    const target = sessions.find((s) => s.id === sessionId);
    if (target && !target.messagesLoaded && !target.isLocalDraft && isCloudSynced) {
      loadConversationMessages(sessionId);
    }
  };

  const saveUpdatedSessions = (newSessions) => {
    setSessions(newSessions);

  };

  useEffect(() => { if (sessions.length) aiService.saveChatSessions(sessions); }, [sessions]);
  useEffect(() => { if (activeSessionId) aiService.saveActiveSessionId(activeSessionId); }, [activeSessionId]);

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
  const handleDeleteSession = async (e, sessionId) => {
    e.stopPropagation();
    const target = sessions.find((s) => s.id === sessionId);
    if (isCloudSynced && target && !target.isLocalDraft) {
      try {
        await aiService.deleteConversation(sessionId);
      } catch (err) {
        if (err?.status !== 404) {
          showToast('error', 'Delete Failed', 'Could not delete conversation from server.');
          return;
        }
      }
    }

    const filtered = sessions.filter((s) => s.id !== sessionId);
    if (filtered.length === 0) {
      const fresh = aiService.createNewSession();
      saveUpdatedSessions([fresh]);
      setActiveSessionId(fresh.id);
    } else {
      saveUpdatedSessions(filtered);
      if (activeSessionId === sessionId) {
        const next = filtered[0];
        setActiveSessionId(next.id);
        if (!next.messagesLoaded && !next.isLocalDraft && isCloudSynced) {
          loadConversationMessages(next.id);
        }
      }
    }
    showToast('info', 'Conversation Deleted', 'Chat history thread removed.');
  };

  // Clear All Sessions
  const handleClearAllHistory = async () => {
    if (isCloudSynced) {
      try {
        await aiService.clearConversations();
      } catch {
        showToast('error', 'Clear Failed', 'Could not clear conversations on server.');
        setConfirmClear(false);
        return;
      }
    }
    const fresh = aiService.createNewSession();
    saveUpdatedSessions([fresh]);
    setActiveSessionId(fresh.id);
    setIsMobileHistoryOpen(false);
    setConfirmClear(false);
    showToast('info', 'History cleared', isCloudSynced ? 'All saved conversations have been cleared.' : 'Conversation history on this device has been cleared.');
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
    const currentSessionId = activeSession.id;
    const updatedSession = {
      ...activeSession,
      title: sessionTitle,
      timestamp: 'Just now',
      lastMessage: text,
      messageCount: updatedMessages.length,
      messages: updatedMessages
    };

    const updatedSessionsList = sessions.map((s) => (s.id === currentSessionId ? updatedSession : s));
    saveUpdatedSessions(updatedSessionsList);
    setInputValue('');
    setIsTyping(true);

    // Call AI inference service with conversationId (omit temp client draft ID so backend creates a real UUID)
    try {
      const res = await aiService.queryCopilot(
        text,
        activeSession.isLocalDraft ? undefined : currentSessionId
      );
      setIsTyping(false);

      const resolvedConversationId = res.data?.conversationId || currentSessionId;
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

      const finalMessages = [...updatedMessages, aiMsg];
      const finalSession = {
        ...updatedSession,
        id: resolvedConversationId,
        isLocalDraft: false,
        messagesLoaded: true,
        lastMessage: aiMsg.text,
        messageCount: finalMessages.length,
        messages: finalMessages
      };

      setSessions((current) =>
        current.map((s) => (s.id === currentSessionId || s.id === resolvedConversationId ? finalSession : s))
      );
      if (resolvedConversationId !== currentSessionId) {
        setActiveSessionId(resolvedConversationId);
      }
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
      setSessions((current) => current.map((s) => (s.id === currentSessionId ? finalSession : s)));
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
            onSelectSession={handleSelectSession}
            onCreateNewChat={handleCreateNewChat}
            onDeleteSession={handleDeleteSession}
            onClearAllHistory={() => setConfirmClear(true)}
            searchHistoryTerm={searchHistoryTerm}
            setSearchHistoryTerm={setSearchHistoryTerm}
            isCloudSynced={isCloudSynced}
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
                onSelectSession={handleSelectSession}
                onCreateNewChat={handleCreateNewChat}
                onDeleteSession={handleDeleteSession}
                onClearAllHistory={() => setConfirmClear(true)}
                searchHistoryTerm={searchHistoryTerm}
                setSearchHistoryTerm={setSearchHistoryTerm}
                isCloudSynced={isCloudSynced}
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
                  Active PRS Session • {activeSession?.messages?.length || activeSession?.messageCount || 0} messages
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
            {isLoadingMessages && (!activeSession?.messages || activeSession.messages.length === 0) ? (
              <div className="flex items-center justify-center py-12 text-xs text-slate-500 dark:text-slate-400">
                Loading conversation history...
              </div>
            ) : (
              activeSession?.messages?.map((msg) => (
                <AIChatMessage
                  key={msg.id}
                  message={msg}
                  onQuickQuery={handleSendMessage}
                />
              ))
            )}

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
