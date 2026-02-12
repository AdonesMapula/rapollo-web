import React from "react";
import { Link } from "react-router-dom";
import { FaFacebookF, FaInstagram, FaEnvelope, FaYoutube } from "react-icons/fa";
import Logo from "/src/assets/logo2.png";

const Footer = () => {
  return (
    <footer className="bg-rapollo-surface border-t border-rapollo-border text-white mt-auto">
      <div className="max-w-6xl mx-auto px-6 py-12 flex flex-col md:flex-row items-center justify-between gap-6">
        <Link to="/" className="flex items-center gap-3">
          <img src={Logo} alt="Rapollo" className="h-9 md:h-10 opacity-90" />
          <span className="font-display text-lg font-semibold text-white/95">Rapollo</span>
        </Link>
        <p className="text-rapollo-muted text-sm order-last md:order-none">© 2025 Rapollo. All rights reserved.</p>
        <div className="flex items-center gap-6">
          <a href="https://web.facebook.com/rapollocebu/" target="_blank" rel="noopener noreferrer" className="text-rapollo-muted hover:text-rapollo-accent transition-colors" aria-label="Facebook">
            <FaFacebookF className="text-lg" />
          </a>
          <a href="mailto:rapollo.ubec@gmail.com" className="text-rapollo-muted hover:text-rapollo-accent transition-colors" aria-label="Email">
            <FaEnvelope className="text-lg" />
          </a>
          <a href="https://www.instagram.com/rapollo.ubec/" target="_blank" rel="noopener noreferrer" className="text-rapollo-muted hover:text-rapollo-accent transition-colors" aria-label="Instagram">
            <FaInstagram className="text-lg" />
          </a>
          <a href="https://www.youtube.com/@RAPOLLO" target="_blank" rel="noopener noreferrer" className="text-rapollo-muted hover:text-rapollo-accent transition-colors" aria-label="YouTube">
            <FaYoutube className="text-lg" />
          </a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
