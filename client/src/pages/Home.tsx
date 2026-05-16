import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { CheckCircle2, ArrowRight } from "lucide-react";

const Home: React.FC = () => {
    const { token } = useAuth();
    const navigate = useNavigate();

    return (
        <div style={{
            minHeight: "100vh",
            background: "var(--bg-primary)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: "2rem",
            textAlign: "center",
        }}>
            {/* Logo */}
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "3rem" }}>
                <div style={{
                    width: 40, height: 40,
                    background: "var(--accent-primary)",
                    borderRadius: 10,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    boxShadow: "0 0 20px var(--accent-glow)",
                }}>
                    <CheckCircle2 size={24} color="white" />
                </div>
                <span style={{ fontSize: "1.5rem", fontWeight: 800, color: "var(--text-primary)", letterSpacing: "-0.02em" }}>
                    Title Verifier
                </span>
            </div>

            {/* Hero Section */}
            <div style={{ maxWidth: "900px", width: "100%", margin: "0 auto" }}>
                <h1 style={{
                    fontSize: "4.5rem",
                    fontWeight: 900,
                    lineHeight: 1.05,
                    marginBottom: "1.75rem",
                    background: "linear-gradient(135deg, #FFF 0%, var(--accent-primary) 100%)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    letterSpacing: "-0.04em",
                }}>
                    Validate Your Research Titles with Precision
                </h1>

                <p style={{
                    color: "var(--text-secondary)",
                    fontSize: "1.35rem",
                    maxWidth: "640px",
                    lineHeight: 1.6,
                    margin: "0 auto 3.5rem auto",
                    fontWeight: 450,
                    letterSpacing: "-0.01em",
                }}>
                    Ensure your project or research paper title is original and unique.
                    Our advanced validation system checks for similarities against vast databases to guarantee authenticity.
                </p>

                {/* CTA */}
                {token ? (
                    <button className="btn btn-primary" style={{ fontSize: "1.1rem", padding: "1rem 2.5rem", borderRadius: "12px" }} onClick={() => navigate("/dashboard")}>
                        Go to Dashboard <ArrowRight size={20} style={{ marginLeft: "0.5rem" }} />
                    </button>
                ) : (
                    <div style={{ display: "flex", gap: "1.5rem", flexWrap: "wrap", justifyContent: "center", alignItems: "center" }}>
                        <Link to="/login">
                            <button className="btn btn-primary" style={{ fontSize: "1.1rem", padding: "1rem 2.5rem", borderRadius: "12px" }}>
                                Sign In <ArrowRight size={20} style={{ marginLeft: "0.5rem" }} />
                            </button>
                        </Link>
                        <Link to="/register" style={{
                            color: "var(--text-secondary)",
                            fontSize: "1rem",
                            fontWeight: 500,
                            textDecoration: "none",
                            transition: "color 0.2s"
                        }}
                            onMouseEnter={(e) => e.currentTarget.style.color = "var(--text-primary)"}
                            onMouseLeave={(e) => e.currentTarget.style.color = "var(--text-secondary)"}
                        >
                            Create Account
                        </Link>
                    </div>
                )}
            </div>

            {/* Feature labels */}
            <div style={{ display: "flex", gap: "1rem", marginTop: "4.5rem", flexWrap: "wrap", justifyContent: "center" }}>
                {["Professional Validation", "Instant Checks", "Enterprise Admin Dashboard", "Audit Trails"].map(f => (
                    <span key={f} style={{
                        padding: "0.5rem 1rem",
                        background: "var(--bg-secondary)",
                        border: "1px solid var(--border)",
                        borderRadius: 999,
                        fontSize: "0.85rem",
                        fontWeight: 500,
                        color: "var(--text-secondary)",
                        opacity: 0.8,
                    }}>
                        {f}
                    </span>
                ))}
            </div>
        </div>
    );
};

export default Home;
