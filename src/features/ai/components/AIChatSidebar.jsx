
import { Button } from '../../../components/ui/Button.jsx';
import {
  Sparkles,
  Plus,
  Search,
  MessageSquare,
  Trash2,
  X,
  Bot
} from 'lucide-react';

export const AIChatSidebar = ({
  sessions,
  activeSessionId,
  onSelectSession,
  onCreateNewChat,
  onDeleteSession,
  onClearAllHistory,
  searchHistoryTerm,
  setSearchHistoryTerm,
  isCloudSynced = false,
  isMobile = false,
  onCloseMobile
}) => {
  const term = searchHistoryTerm.trim().toLowerCase();
  const filteredSessions = sessions.filter((s) =>
    !term ||
    (s.title || '').toLowerCase().includes(term) ||
    (s.lastMessage || '').toLowerCase().includes(term) ||
    (s.messages || []).some((m) => (m.text || '').toLowerCase().includes(term))
  );

  return (
    <div className="flex flex-col h-full min-h-0 justify-between p-3.5 sm:p-4 bg-slate-50/80 dark:bg-slate-900/90 transition-colors">
      <div className="space-y-3 flex flex-col h-full min-h-0">
        {/* Header Branding & New Chat CTA */}
        <div className="space-y-2.5 shrink-0 pb-1">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-blue-700 via-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-xs">
                <Sparkles className="w-4 h-4 text-amber-300 animate-pulse" />
              </div>
              <div>
                <h2 className="text-xs font-extrabold text-slate-900 dark:text-white leading-tight">
                  AI Travel Copilot
                </h2>
                <span className="text-[9px] text-blue-600 dark:text-blue-400 font-bold uppercase tracking-wider">
                  Gemini 2.0 Flash
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <Button
                variant="primary"
                size="sm"
                onClick={onCreateNewChat}
                leftIcon={<Plus className="w-3.5 h-3.5" />}
                className="shadow-xs text-xs font-bold px-2.5 py-1"
              >
                New Chat
              </Button>

              {isMobile && onCloseMobile && (
                <button
                  type="button"
                  onClick={onCloseMobile}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>
          </div>

          {/* Search Past Conversations */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 absolute left-3 top-2.5 pointer-events-none" />
            <input
              type="text"
              placeholder="Search chat history..."
              value={searchHistoryTerm}
              onChange={(e) => setSearchHistoryTerm(e.target.value)}
              className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 rounded-xl pl-8 pr-3 py-1.5 text-xs outline-none focus:border-blue-600 dark:focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all shadow-2xs"
            />
          </div>
        </div>

        {/* Session Threads Scrollable List */}
        <div className="space-y-1 flex-1 overflow-y-auto pr-1 min-h-0">
          <div className="flex items-center justify-between text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider px-1 pt-0.5 pb-1">
            <span>Recent Conversations ({filteredSessions.length})</span>
          </div>

          {filteredSessions.length === 0 ? (
            <div className="text-center py-8 text-slate-400 dark:text-slate-500 text-xs">
              <MessageSquare className="w-7 h-7 mx-auto mb-1.5 opacity-30" />
              <p className="text-[11px]">No matching chats found</p>
            </div>
          ) : (
            filteredSessions.map((session) => {
              const isActive = session.id === activeSessionId;
              const lastMessage =
                session.messages?.[session.messages.length - 1]?.text ||
                session.lastMessage ||
                'No messages yet';

              return (
                <div
                  key={session.id}
                  onClick={() => {
                    onSelectSession(session.id);
                    if (isMobile && onCloseMobile) onCloseMobile();
                  }}
                  className={`p-2.5 rounded-xl border transition-all cursor-pointer flex items-start justify-between gap-2 group ${
                    isActive
                      ? 'bg-white dark:bg-slate-800 border-blue-400 dark:border-blue-500 shadow-xs ring-1 ring-blue-500/20'
                      : 'bg-transparent hover:bg-white/80 dark:hover:bg-slate-800/60 border-transparent hover:border-slate-200 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <MessageSquare
                        className={`w-3.5 h-3.5 shrink-0 ${
                          isActive ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300'
                        }`}
                      />
                      <h4
                        className={`text-xs font-bold truncate ${
                          isActive ? 'text-slate-900 dark:text-white' : 'text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {session.title || 'Travel Query'}
                      </h4>
                    </div>
                    <p className="text-[11px] text-slate-400 dark:text-slate-500 truncate mt-0.5 pl-5">
                      {lastMessage}
                    </p>
                    <span className="text-[9px] text-slate-400 dark:text-slate-500 font-medium pl-5 block mt-0.5">
                      {session.timestamp || 'Recent'}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => onDeleteSession(e, session.id)}
                    className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-lg transition-all"
                    title="Delete Conversation"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })
          )}
        </div>

        {/* Footer Model & Clear Bar */}
        <div className="shrink-0 pt-2 border-t border-slate-200/80 dark:border-slate-800">
          <div className="bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200/60 dark:border-blue-900 rounded-xl p-2.5 text-[11px] text-blue-900 dark:text-blue-200 mb-2 flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Bot className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              <span className="font-bold">PRS Data Sync: Live</span>
            </div>
            <span className="text-[9px] font-mono bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 px-1.5 py-0.5 rounded font-bold">
              99.8% ML
            </span>
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 px-1">
            <span>{isCloudSynced ? 'Synced with RailConnect' : 'Conversations stored locally'}</span>
            <button
              type="button"
              onClick={onClearAllHistory}
              className="text-slate-400 dark:text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 transition-colors font-medium cursor-pointer"
            >
              Clear All
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
