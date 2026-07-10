"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { api } from "@/lib/api";

export default function Chat() {
  const { isAuthenticated, isLoading, logout } = useAuth();
  const router = useRouter();
  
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
      loadHistory();
    }
  }, [isAuthenticated]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const loadHistory = async () => {
    try {
      const history = await api.getChatHistory();
      // Django backend returns array of Conversation objects
      // Format: { id, chat_request, chat_response, time, chat: { user: { first_name... } } }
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
    if (!input.trim()) return;

    const userMessage = input.trim();
    setInput("");
    setError(null);
    setMessages(prev => [...prev, { type: 'user', text: userMessage }]);
    setIsSending(true);

    try {
      const responseText = await api.sendMessage(userMessage);
      setMessages(prev => [...prev, { type: 'bot', text: responseText }]);
    } catch (err) {
      setError("Failed to send message.");
      // Pop the user message if it failed, or show error state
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
        
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: "0.875rem", color: "var(--text-secondary)", marginBottom: "1rem", fontWeight: "500" }}>
            Chat Session Active
          </div>
        </div>

        <button onClick={logout} className="btn-primary" style={{ background: "transparent", border: "1px solid rgba(255,255,255,0.1)", color: "var(--text-primary)" }}>
          Sign Out
        </button>
      </aside>

      {/* Main Chat Area */}
      <main style={{ flex: 1, display: "flex", flexDirection: "column", position: "relative" }}>
        
        {/* Messages Container */}
        <div style={{ flex: 1, overflowY: "auto", padding: "2rem", display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          
          {messages.length === 0 && !isSending && (
            <div className="flex-center" style={{ flex: 1, flexDirection: "column", color: "var(--text-secondary)" }}>
              <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>👋</div>
              <h3>Hello there!</h3>
              <p>Ask me anything about Adarsh Pathak.</p>
            </div>
          )}

          {messages.map((msg, idx) => (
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
          ))}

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
                disabled={isSending}
                style={{ borderRadius: "var(--radius-full)", padding: "1rem 1.5rem", background: "var(--bg-glass)" }}
              />
              <button 
                type="submit" 
                className="btn-primary" 
                disabled={isSending || !input.trim()}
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
