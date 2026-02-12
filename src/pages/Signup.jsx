import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { auth, db } from "../firebase";
import { createUserWithEmailAndPassword, sendEmailVerification, signOut } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import loginBackground from "../assets/aboutus.jpg";
import rapolloLogo from "../assets/logo.png";
import TermsAndConditionsModal from "./TermsAndConditionsModal";

export default function SignUp() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [showTerms, setShowTerms] = useState(false);
  const navigate = useNavigate();

  const handleSignUp = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMessage("");
    setLoading(true);

    if (password !== confirmPassword) {
      setError("Passwords do not match!");
      setLoading(false);
      return;
    }

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      await sendEmailVerification(user);
      setSuccessMessage("Verification email sent! Please check your inbox.");

      await setDoc(doc(db, "users", user.uid), {
        email: user.email,
        role: "user",
        createdAt: new Date(),
      });

      await signOut(auth);

      setTimeout(() => {
        navigate("/login");
      }, 5000);
    } catch (error) {
      setError(error.message);
      console.error("Sign Up error:", error);
    }

    setLoading(false);
  };

  return (
    <div className="flex min-h-screen">
      <div className="w-1/2 min-h-screen bg-cover bg-center relative hidden md:block" style={{ backgroundImage: `url(${loginBackground})` }}>
        <div className="absolute inset-0 bg-rapollo-dark/80 flex items-center justify-center">
          <img src={rapolloLogo} alt="Rapollo" className="max-w-xs" />
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center bg-rapollo-charcoal text-white p-8">
        <div className="w-full max-w-sm">
          <form onSubmit={handleSignUp}>
            <h2 className="font-display font-bold text-2xl text-center mb-6">Sign up</h2>
            {error && <p className="text-rapollo-accent text-sm mb-4 text-center">{error}</p>}
            {successMessage && <p className="text-green-400 text-sm mb-4 text-center">{successMessage}</p>}

            <label htmlFor="email" className="block text-white/70 text-sm mb-1">Email</label>
            <input type="email" id="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-4 py-2.5 bg-rapollo-dark border border-white/10 rounded-lg text-white placeholder-white/40 focus:outline-none focus:border-rapollo-accent mb-4" placeholder="you@example.com" required />

            <label htmlFor="password" className="block text-white/70 text-sm mb-1">Password</label>
            <input type="password" id="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full px-4 py-2.5 bg-rapollo-dark border border-white/10 rounded-lg text-white placeholder-white/40 focus:outline-none focus:border-rapollo-accent mb-4" placeholder="••••••••" required />

            <label htmlFor="confirmPassword" className="block text-white/70 text-sm mb-1">Confirm password</label>
            <input type="password" id="confirmPassword" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="w-full px-4 py-2.5 bg-rapollo-dark border border-white/10 rounded-lg text-white placeholder-white/40 focus:outline-none focus:border-rapollo-accent mb-4" placeholder="••••••••" required />

            <div className="flex items-start gap-2 mb-6">
              <input type="checkbox" id="terms" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="mt-1 rounded border-white/20 text-rapollo-accent focus:ring-rapollo-accent" />
              <label htmlFor="terms" className="text-sm text-white/70 cursor-pointer">
                I agree to the <button type="button" className="underline text-rapollo-accent hover:no-underline" onClick={() => setShowTerms(true)}>Terms & Conditions</button>
              </label>
            </div>

            <button type="submit" className={`w-full py-3 rounded-lg font-semibold uppercase tracking-wider transition-colors ${agreed ? "btn-primary" : "bg-white/20 cursor-not-allowed text-white/50"}`} disabled={!agreed || loading}>
              {loading ? "Signing up..." : "Sign up"}
            </button>

            <p className="text-sm text-center mt-4 text-white/60">
              Already have an account? <button type="button" className="text-rapollo-accent hover:underline" onClick={() => navigate("/login")}>Log in</button>
            </p>
          </form>
        </div>
      </div>

      {showTerms && (
        <TermsAndConditionsModal isOpen={showTerms} onClose={() => setShowTerms(false)} onAccept={() => { setAgreed(true); setShowTerms(false); }} />
      )}
    </div>
  );
}
