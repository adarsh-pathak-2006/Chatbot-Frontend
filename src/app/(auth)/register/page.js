"use client";

import { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";

export default function Register() {
  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    username: "",
    email: "",
    password: ""
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const router = useRouter();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    
    const result = await register(formData);
    if (result.success) {
      router.push('/login?registered=true');
    } else {
      setError(result.error);
    }
    setLoading(false);
  };

  return (
    <div className="container flex-center" style={{ minHeight: "100vh", padding: "2rem 1.5rem" }}>
      <div className="glass-panel animate-fade-in" style={{ padding: "3rem", width: "100%", maxWidth: "500px" }}>
        <h2 style={{ fontSize: "2rem", marginBottom: "0.5rem", textAlign: "center" }}>Create Account</h2>
        <p style={{ color: "var(--text-secondary)", marginBottom: "2rem", textAlign: "center" }}>Join to ask questions</p>
        
        {error && (
          <div style={{ background: "rgba(239, 68, 68, 0.1)", color: "var(--error)", padding: "0.75rem", borderRadius: "var(--radius-sm)", marginBottom: "1.5rem", fontSize: "0.875rem", border: "1px solid rgba(239, 68, 68, 0.2)" }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
            <div className="form-group">
              <label className="form-label">First Name</label>
              <input name="first_name" type="text" className="input-field" placeholder="First Name" onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label className="form-label">Last Name</label>
              <input name="last_name" type="text" className="input-field" placeholder="Last Name" onChange={handleChange} required />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Username</label>
            <input name="username" type="text" className="input-field" placeholder="Choose a username" onChange={handleChange} required />
          </div>

          <div className="form-group">
            <label className="form-label">Email</label>
            <input name="email" type="email" className="input-field" placeholder="Enter your email" onChange={handleChange} required />
          </div>
          
          <div className="form-group" style={{ marginBottom: "2rem" }}>
            <label className="form-label">Password</label>
            <input name="password" type="password" className="input-field" placeholder="Create a password" onChange={handleChange} required />
          </div>
          
          <button type="submit" className="btn-primary" style={{ width: "100%" }} disabled={loading}>
            {loading ? "Creating Account..." : "Create Account"}
          </button>
        </form>

        <div style={{ marginTop: "1.5rem", textAlign: "center", fontSize: "0.875rem", color: "var(--text-secondary)" }}>
          Already have an account? <Link href="/login" className="text-gradient" style={{ fontWeight: "600" }}>Sign in</Link>
        </div>
      </div>
    </div>
  );
}
