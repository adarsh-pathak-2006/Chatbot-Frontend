"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { api } from "@/lib/api";

export default function Chat() {
  const { isAuthenticated, isLoading, logout } = useAuth();
  const router = useRouter();
  
  const [chats, setChats] = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);
  
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push("/login");
    }
  }, [isAuthenticated, isLoading, router]);

  useEffect(() => {
    if (isAuthenticated) {
      loadChats();
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (activeChatId) {
      loadChatHistory(activeChatId);
    } else {
      setMessages([]);
    }
  }, [activeChatId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const loadChats = async () => {
    try {
      const chatList = await api.getChats();
      setChats(chatList);
      if (chatList.length > 0 && !activeChatId) {
        setActiveChatId(chatList[0].id);
      }
    } catch (err) {
      console.error("Failed to load chats:", err);
    }
  };

  const handleNewChat = async () => {
    try {
      const newChat = await api.createChat();
      setChats(prev => [newChat, ...prev]);
      setActiveChatId(newChat.id);
    } catch (err) {
      console.error("Failed to create new chat:", err);
    }
  };

  const loadChatHistory = async (chatId) => {
    try {
      const history = await api.getChatHistory(chatId);
      const formattedMessages = [];
      history.forEach(conv => {
        formattedMessages.push({ type: 'user', text: conv.chat_request });
        formattedMessages.push({ type: 'bot', text: conv.chat_response });
      });
      setMessages(formattedMessages);
    } catch (err) {
      setError("Failed to load chat history.");
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || !activeChatId) return;

    const userMessage = input.trim();
    setInput("");
    setError(null);
    setMessages(prev => [...prev, { type: 'user', text: userMessage }]);
    setIsSending(true);

    try {
      const responseText = await api.sendMessage(activeChatId, userMessage);
      setMessages(prev => [...prev, { type: 'bot', text: responseText }]);
    } catch (err) {
      setError("Failed to send message.");
    } finally {
      setIsSending(false);
    }
  };

  if (isLoading || !isAuthenticated) return null;

  return (
    <div style={{ display: "flex", height: "100vh", backgroundColor: "var(--bg-primary)" }}>
      {/* Sidebar */}
      <aside className="glass-panel" style={{ width: "260px", border: "none", borderRight: "1px solid var(--border-glass)", borderRadius: 0, padding: "1.5rem", display: "flex", flexDirection: "column" }}>
        <div style={{ marginBottom: "2rem" }}>
          <h2 className="text-gradient" style={{ fontSize: "1.5rem", margin: 0 }}>About Me AI</h2>
          <p style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>Ask anything about Adarsh</p>
        </div>
        
        <button 
          onClick={handleNewChat} 
          className="btn-primary" 
          style={{ width: "100%", marginBottom: "1.5rem", padding: "0.75rem" }}
        >
          + New Chat
        </button>

        <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: "0.5rem", paddingRight: "0.5rem" }}>
          <div style={{ fontSize: "0.875rem", color: "var(--text-secondary)", marginBottom: "0.5rem", fontWeight: "500" }}>
            Recent Chats
          </div>
          
          {chats.length === 0 ? (
            <div style={{ fontSize: "0.875rem", color: "var(--text-secondary)", fontStyle: "italic" }}>No chats yet</div>
          ) : (
            chats.map(chat => (
              <div 
                key={chat.id}
                onClick={() => setActiveChatId(chat.id)}
                style={{
                  padding: "0.75rem 1rem",
                  borderRadius: "var(--radius-sm)",
                  cursor: "pointer",
                  fontSize: "0.875rem",
                  background: activeChatId === chat.id ? "rgba(255,255,255,0.1)" : "transparent",
                  color: activeChatId === chat.id ? "var(--text-primary)" : "var(--text-secondary)",
                  transition: "var(--transition-fast)",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis"
                }}
              >
                Chat Session #{chat.id}
              </div>
            ))
          )}
        </div>

        <button onClick={logout} className="btn-primary" style={{ background: "transparent", border: "1px solid rgba(255,255,255,0.1)", color: "var(--text-primary)", marginTop: "1rem" }}>
          Sign Out
        </button>
      </aside>

      {/* Main Chat Area */}
      <main style={{ flex: 1, display: "flex", flexDirection: "column", position: "relative" }}>
        
        {/* Messages Container */}
        <div style={{ flex: 1, overflowY: "auto", padding: "2rem", display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          
          {!activeChatId ? (
             <div className="flex-center" style={{ flex: 1, flexDirection: "column", color: "var(--text-secondary)" }}>
               <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>💬</div>
               <h3>Select a Chat</h3>
               <p>Create a new chat or select an existing one to begin.</p>
             </div>
          ) : messages.length === 0 && !isSending ? (
            <div className="flex-center" style={{ flex: 1, flexDirection: "column", color: "var(--text-secondary)" }}>
              <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>👋</div>
              <h3>Hello there!</h3>
              <p>Ask me anything about Adarsh Pathak.</p>
            </div>
          ) : (
            messages.map((msg, idx) => (
              <div key={idx} className="animate-fade-in" style={{
                alignSelf: msg.type === 'user' ? 'flex-end' : 'flex-start',
                maxWidth: '80%',
                display: 'flex',
                flexDirection: 'column'
              }}>
                <div style={{
                  fontSize: "0.75rem",
                  color: "var(--text-secondary)",
                  marginBottom: "0.25rem",
                  textAlign: msg.type === 'user' ? 'right' : 'left',
                  padding: "0 0.5rem"
                }}>
                  {msg.type === 'user' ? 'You' : 'AI Assistant'}
                </div>
                <div style={{
                  background: msg.type === 'user' ? 'var(--accent-gradient)' : 'var(--bg-glass)',
                  padding: "1rem 1.25rem",
                  borderRadius: "var(--radius-lg)",
                  borderBottomRightRadius: msg.type === 'user' ? '4px' : 'var(--radius-lg)',
                  borderBottomLeftRadius: msg.type === 'bot' ? '4px' : 'var(--radius-lg)',
                  border: msg.type === 'bot' ? '1px solid var(--border-glass)' : 'none',
                  color: 'white',
                  lineHeight: "1.6",
                  boxShadow: msg.type === 'user' ? 'var(--shadow-glow)' : 'var(--shadow-glass)',
                  whiteSpace: "pre-wrap"
                }}>
                  {msg.text}
                </div>
              </div>
            ))
          )}

          {isSending && (
            <div className="animate-fade-in" style={{ alignSelf: 'flex-start' }}>
              <div style={{ background: 'var(--bg-glass)', padding: "1rem", borderRadius: "var(--radius-lg)", border: '1px solid var(--border-glass)' }}>
                <div style={{ display: 'flex', gap: '0.25rem' }}>
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--accent-primary)', animation: 'pulse-glow 1.5s infinite' }}></div>
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--accent-secondary)', animation: 'pulse-glow 1.5s infinite 0.2s' }}></div>
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--accent-primary)', animation: 'pulse-glow 1.5s infinite 0.4s' }}></div>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div style={{ padding: "1.5rem", background: "rgba(10,10,15,0.8)", backdropFilter: "blur(20px)", borderTop: "1px solid var(--border-glass)" }}>
          <div style={{ maxWidth: "800px", margin: "0 auto" }}>
            {error && <div style={{ color: "var(--error)", fontSize: "0.875rem", marginBottom: "0.5rem" }}>{error}</div>}
            <form onSubmit={handleSend} style={{ display: "flex", gap: "1rem" }}>
              <input
                type="text"
                className="input-field"
                placeholder="Ask about Adarsh..."
                value={input}
                onChange={e => setInput(e.target.value)}
                disabled={isSending || !activeChatId}
                style={{ borderRadius: "var(--radius-full)", padding: "1rem 1.5rem", background: "var(--bg-glass)" }}
              />
              <button 
                type="submit" 
                className="btn-primary" 
                disabled={isSending || !input.trim() || !activeChatId}
                style={{ width: "50px", height: "50px", padding: 0, flexShrink: 0 }}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="22" y1="2" x2="11" y2="13"></line>
                  <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
                </svg>
              </button>
            </form>
          </div>
        </div>

      </main>
    </div>
  );
}
