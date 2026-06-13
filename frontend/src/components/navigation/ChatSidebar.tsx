import { Plus, MessageSquare, Trash2, ChevronLeft, Menu, X } from "lucide-react";
import { useState } from "react";

interface ChatSession {
  id: string;
  title: string;
  createdAt: Date;
}

interface ChatSidebarProps {
  sessions: ChatSession[];
  activeSessionId: string | null;
  onNewChat: () => void;
  onSelectSession: (id: string) => void;
  onDeleteSession: (id: string) => void;
}

const ChatSidebar = ({
  sessions,
  activeSessionId,
  onNewChat,
  onSelectSession,
  onDeleteSession,
}: ChatSidebarProps) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {/* Mobile/Tablet Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="lg:hidden fixed top-4 left-4 z-40 w-10 h-10 rounded-lg bg-primary text-white flex items-center justify-center hover:bg-primary/90 transition-colors shadow-lg"
      >
        {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

      {/* Sidebar */}
      <div
        className={`fixed lg:relative top-0 left-0 h-screen w-64 bg-card border-r border-border z-30 flex flex-col transform transition-transform duration-300 ${
          isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border">
          <h2 className="font-semibold text-foreground">Chats</h2>
          {isOpen && (
            <button
              onClick={() => setIsOpen(false)}
              className="lg:hidden w-6 h-6 rounded flex items-center justify-center hover:bg-primary/10"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* New Chat Button */}
        <button
          onClick={() => {
            onNewChat();
            setIsOpen(false);
          }}
          className="m-4 h-10 bg-primary text-white rounded-lg font-medium flex items-center justify-center gap-2 hover:bg-primary/90 transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>New Chat</span>
        </button>

        {/* Chat Sessions List */}
        <div className="flex-1 overflow-y-auto px-3 py-2 space-y-2">
          {sessions.length === 0 ? (
            <p className="text-xs text-muted-foreground text-center py-8">
              No chats yet. Start a new one!
            </p>
          ) : (
            sessions.map((session) => (
              <div
                key={session.id}
                className={`flex items-center gap-2 p-3 rounded-lg transition-colors group ${
                  activeSessionId === session.id
                    ? "bg-primary/10 border border-primary"
                    : "hover:bg-muted border border-transparent"
                }`}
              >
                <MessageSquare className="w-4 h-4 flex-shrink-0 text-primary" />
                <div
                  className="flex-1 min-w-0 cursor-pointer"
                  onClick={() => {
                    onSelectSession(session.id);
                    setIsOpen(false);
                  }}
                >
                  <p className="text-sm font-medium text-foreground truncate">
                    {session.title}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(session.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteSession(session.id);
                  }}
                  className="opacity-0 group-hover:opacity-100 w-6 h-6 rounded flex items-center justify-center hover:bg-destructive/10 text-destructive transition-all"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Overlay for Mobile/Tablet when open */}
        {isOpen && (
          <div
            className="lg:hidden fixed inset-0 bg-black/50 -z-10"
            onClick={() => setIsOpen(false)}
          />
        )}
      </div>
    </>
  );
};

export default ChatSidebar;
