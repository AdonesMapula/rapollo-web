import React, { useState, useEffect } from "react";
import { NavLink, useNavigate, useLocation } from "react-router-dom";
import { auth } from "../firebase";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { FaSignOutAlt, FaSignInAlt, FaBars, FaTimes } from "react-icons/fa";
import logo from "../assets/logo.png";
import logoHover from "../assets/logo3.png";

const navItems = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About" },
  { to: "/events", label: "Events" },
  { to: "/emcees", label: "Emcees" },
  { to: "/shop", label: "Shop" },
  { to: "/tickets", label: "Tickets" },
];

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [logoSrc, setLogoSrc] = useState(logo);
  const [user, setUser] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => setUser(currentUser));
    return () => unsubscribe();
  }, []);

  // Close sidebar on route change (e.g. after clicking a link)
  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  // Prevent body scroll when sidebar is open on mobile
  useEffect(() => {
    if (sidebarOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [sidebarOpen]);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setSidebarOpen(false);
      navigate("/login");
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  return (
    <>
      {/* Mobile: no top bar, only floating hamburger - high contrast so it's visible */}
      <button
        type="button"
        className="md:hidden fixed top-4 right-4 z-[1100] w-12 h-12 flex items-center justify-center rounded-xl bg-rapollo-elevated border-2 border-rapollo-accent/60 text-white hover:bg-rapollo-accent/20 hover:border-rapollo-accent transition-all shadow-lg shadow-black/30"
        onClick={() => setSidebarOpen(true)}
        aria-label="Open menu"
      >
        <FaBars className="text-xl" />
      </button>

      {/* Desktop: full navbar (hidden on mobile) */}
      <nav className="navbar hidden md:flex">
        <ul className="navbar-links flex-1 max-w-4xl justify-center items-center gap-0.5">
          <li><NavLink to="/" className={({ isActive }) => `nav-item ${isActive ? "active-nav" : ""}`}>Home</NavLink></li>
          <li><NavLink to="/about" className={({ isActive }) => `nav-item ${isActive ? "active-nav" : ""}`}>About</NavLink></li>
          <li><NavLink to="/events" className={({ isActive }) => `nav-item ${isActive ? "active-nav" : ""}`}>Events</NavLink></li>
          <li>
            <NavLink to="/" className="nav-item px-2" aria-label="Rapollo Home">
              <img src={logoSrc} alt="Rapollo" className="nav-logo" onMouseEnter={() => setLogoSrc(logoHover)} onMouseLeave={() => setLogoSrc(logo)} />
            </NavLink>
          </li>
          <li><NavLink to="/emcees" className={({ isActive }) => `nav-item ${isActive ? "active-nav" : ""}`}>Emcees</NavLink></li>
          <li><NavLink to="/shop" className={({ isActive }) => `nav-item ${isActive ? "active-nav" : ""}`}>Shop</NavLink></li>
          <li><NavLink to="/tickets" className={({ isActive }) => `nav-item ${isActive ? "active-nav" : ""}`}>Tickets</NavLink></li>
        </ul>
        <div className="flex items-center">
          {user ? (
            <button onClick={handleLogout} className="btn-ghost flex items-center gap-2 py-2 px-4 rounded-full border border-white/15 hover:border-rapollo-accent hover:text-rapollo-accent text-white/80">
              <FaSignOutAlt className="text-lg" /> <span className="text-sm font-medium">Out</span>
            </button>
          ) : (
            <button
              onClick={() => navigate("/login")}
              className="flex items-center gap-2 py-2 px-4 rounded-lg text-sm font-medium text-white/70 border border-white/10 bg-white/5 hover:bg-white/10 hover:text-white/90 hover:border-white/20 transition-colors"
            >
              <FaSignInAlt className="text-lg" /> Sign in
            </button>
          )}
        </div>
      </nav>

      {/* Mobile sidebar overlay */}
      <div
        className={`fixed inset-0 bg-black/60 backdrop-blur-sm z-[1001] transition-opacity duration-300 md:hidden ${sidebarOpen ? "opacity-100" : "opacity-0 pointer-events-none"}`}
        onClick={() => setSidebarOpen(false)}
        aria-hidden={!sidebarOpen}
      />

      {/* Mobile sidebar panel */}
      <aside
        className={`fixed top-0 right-0 h-full w-[min(280px,85vw)] bg-rapollo-surface border-l border-rapollo-border z-[1002] flex flex-col shadow-2xl transition-transform duration-300 ease-out md:hidden ${sidebarOpen ? "translate-x-0" : "translate-x-full"}`}
        aria-label="Main menu"
      >
        <div className="flex items-center justify-between p-4 border-b border-rapollo-border">
          <span className="font-display font-bold text-lg text-white">Menu</span>
          <button
            type="button"
            className="w-10 h-10 flex items-center justify-center rounded-lg text-white/70 hover:bg-white/10 hover:text-white transition-colors"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close menu"
          >
            <FaTimes className="text-xl" />
          </button>
        </div>
        <nav className="flex-1 overflow-y-auto p-4">
          <ul className="space-y-1">
            {navItems.map(({ to, label }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  className={({ isActive }) =>
                    `block nav-item-sidebar py-3 px-4 rounded-lg text-lg ${isActive ? "active-nav bg-rapollo-elevated text-rapollo-accent" : "text-white/85 hover:bg-white/5 hover:text-white"}`
                  }
                >
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="p-4 border-t border-rapollo-border space-y-2">
          {user ? (
            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-lg border border-rapollo-border text-white/90 hover:bg-rapollo-elevated hover:border-rapollo-accent hover:text-rapollo-accent transition-colors"
            >
              <FaSignOutAlt className="text-lg" /> Sign out
            </button>
          ) : (
            <button
              onClick={() => { setSidebarOpen(false); navigate("/login"); }}
              className="w-full py-3.5 flex items-center justify-center gap-2 rounded-lg border border-rapollo-border text-white/90 hover:bg-rapollo-elevated hover:border-rapollo-accent hover:text-rapollo-accent transition-colors"
            >
              <FaSignInAlt /> Sign in
            </button>
          )}
        </div>
      </aside>
    </>
  );
};

export default Navbar;
