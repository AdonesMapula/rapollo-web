import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { auth } from "../firebase";
import {
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  onAuthStateChanged,
} from "firebase/auth";
import loginBackground from "../assets/aboutus.jpg";
import rapolloLogo from "../assets/logo.png";

export default function Login({ loginHandler, showAsModal = false, onClose }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [resetMessage, setResetMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user && !showAsModal) {
        console.log("User is already logged in:", user);
        navigate("/home");
      }
    });
    return () => unsubscribe();
  }, [navigate, showAsModal]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
  
    try {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
      
        if (!user.emailVerified) {
          setError("Thank you! Please continue your shopping.");
          setLoading(false);
          if (showAsModal) setTimeout(() => onClose(), 1500);
          return;
        }
        loginHandler && loginHandler(user);
        if (showAsModal) onClose();
        else navigate("/");
      } catch (error) {
        setError("Invalid email or password");
        console.error("Login error:", error);
      }
      
      setLoading(false);
    
    };

  const handleForgotPassword = async () => {
    if (!email) {
      setError("Please enter your email first!");
      return;
    }

    try {
      await sendPasswordResetEmail(auth, email);
      setResetMessage("Password reset email sent! Check your inbox.");
      setError("");
    } catch (error) {
      setError("Failed to send reset email. Check your email address.");
      console.error("Forgot Password error:", error);
    }
  };

  return (
    <div className={`flex min-h-screen ${showAsModal ? "fixed inset-0 bg-black/90 justify-center items-center z-50 p-4" : ""}`}>
      {!showAsModal && (
        <div className="w-1/2 min-h-screen bg-cover bg-center relative hidden md:block" style={{ backgroundImage: `url(${loginBackground})` }}>
          <div className="absolute inset-0 bg-rapollo-dark/80 flex items-center justify-center">
            <img src={rapolloLogo} alt="Rapollo" className="max-w-xs" />
          </div>
        </div>
      )}

      <div className={`flex items-center justify-center flex-1 ${showAsModal ? "w-full" : "w-full md:w-1/2"} bg-rapollo-surface text-white p-8`}>
        <div className={`${showAsModal ? "bg-rapollo-elevated border border-white/10 rounded-xl p-6 w-full max-w-md" : "w-full max-w-sm"}`}>
          <form onSubmit={handleLogin}>
            <h2 className="font-display font-bold text-2xl text-center mb-6">Log in</h2>
            {error && <p className="text-rapollo-accent text-sm mb-4 text-center">{error}</p>}
            {resetMessage && <p className="text-green-400 text-sm mb-4 text-center">{resetMessage}</p>}

            <label htmlFor="email" className="block text-white/70 text-sm mb-1">Email</label>
            <input type="email" id="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-4 py-2.5 bg-rapollo-dark border border-white/10 rounded-street text-white placeholder-white/40 focus:outline-none focus:border-rapollo-accent mb-4" placeholder="you@example.com" required />

            <label htmlFor="password" className="block text-white/70 text-sm mb-1">Password</label>
            <input type="password" id="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full px-4 py-2.5 bg-rapollo-dark border border-white/10 rounded-street text-white placeholder-white/40 focus:outline-none focus:border-rapollo-accent mb-4" placeholder="••••••••" required />

            <div className="flex justify-between text-sm mb-6">
              <button type="button" onClick={handleForgotPassword} className="text-white/60 hover:text-rapollo-accent">Forgot password?</button>
              <button type="button" onClick={() => navigate("/signup")} className="text-white/60 hover:text-rapollo-accent">Sign up</button>
            </div>

            <button type="submit" className="btn-primary w-full py-3" disabled={loading}>{loading ? "Signing in..." : "Sign in"}</button>
            {showAsModal && <button type="button" onClick={onClose} className="btn-ghost w-full mt-3">Close</button>}
            {!showAsModal && <button type="button" onClick={() => navigate("/")} className="btn-ghost w-full mt-3">Continue as guest</button>}
          </form>
        </div>
      </div>
    </div>
  );
}
