"use client";

import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function Home() {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.push("/chat");
    }
  }, [isAuthenticated, isLoading, router]);

  if (isLoading) return null; // Or a sleek loader

  return (
    <div className="container flex-center" style={{ minHeight: "100vh" }}>
      <div className="glass-panel animate-fade-in" style={{ padding: "4rem", textAlign: "center", maxWidth: "800px" }}>
        <h1 style={{ fontSize: "3.5rem", marginBottom: "1.5rem" }}>
          Meet the <span className="text-gradient">About Me Chatbot</span>
        </h1>
        <p style={{ fontSize: "1.25rem", color: "var(--text-secondary)", marginBottom: "3rem", lineHeight: "1.8" }}>
          An AI-powered assistant designed to answer your questions about Adarsh Pathak. 
          Powered by Google Gemini and built with Next.js & Django.
        </p>
        
        <div style={{ display: "flex", gap: "1rem", justifyContent: "center" }}>
          <Link href="/login" className="btn-primary" style={{ minWidth: "160px" }}>
            Sign In
          </Link>
          <Link href="/register" className="btn-primary" style={{ 
            minWidth: "160px", 
            background: "transparent", 
            border: "1px solid var(--accent-primary)" 
          }}>
            Create Account
          </Link>
        </div>
      </div>
    </div>
  );
}
