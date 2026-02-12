import React, { useEffect, useState } from "react";
import { db } from "../firebase";
import { collection, getDocs } from "firebase/firestore";
import { motion } from "framer-motion";
import { FaChevronLeft, FaChevronRight, FaTimes } from "react-icons/fa";

const Emcees = () => {
  const [emcees, setEmcees] = useState([]);
  const [filteredEmcees, setFilteredEmcees] = useState([]);
  const [selectedEmcee, setSelectedEmcee] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortOrder, setSortOrder] = useState("asc");
  const [currentPage, setCurrentPage] = useState(1);
  const emceesPerPage = 6; 
  const totalPages = Math.ceil(filteredEmcees.length / emceesPerPage);


  useEffect(() => {
    const fetchEmcees = async () => {
      const emceesCollection = collection(db, "emcees");
      const emceesSnapshot = await getDocs(emceesCollection);
      const emceeList = emceesSnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setEmcees(emceeList);
      setFilteredEmcees(emceeList);
    };

    fetchEmcees();
  }, []);

  useEffect(() => {
    let sortedEmcees = [...emcees];

    if (searchTerm) {
      sortedEmcees = sortedEmcees.filter((emcee) =>
        emcee.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    sortedEmcees.sort((a, b) => {
      if (sortOrder === "asc") return a.name.localeCompare(b.name);
      return b.name.localeCompare(a.name);
    });

    setFilteredEmcees(sortedEmcees);
    setCurrentPage(1);
  }, [searchTerm, sortOrder, emcees]);

  const indexOfLastEmcee = currentPage * emceesPerPage;
  const indexOfFirstEmcee = indexOfLastEmcee - emceesPerPage;
  const currentEmcees = filteredEmcees.slice(indexOfFirstEmcee, indexOfLastEmcee);

  const panelOpen = !!selectedEmcee;
  const PANEL_WIDTH = 360;

  return (
    <div className="min-h-screen w-full bg-rapollo-dark text-white font-body">
      {/* Left slide-in panel: selected emcee detail — content shifts right, no overlay */}
      <motion.aside
        className="fixed left-0 top-0 bottom-0 z-40 bg-rapollo-elevated border-r border-rapollo-border shadow-xl flex flex-col overflow-hidden pt-20"
        style={{ width: PANEL_WIDTH }}
        initial={false}
        animate={{ x: panelOpen ? 0 : -PANEL_WIDTH }}
        transition={{ type: "tween", duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
      >
        {selectedEmcee && (
          <div className="flex flex-col h-full p-5 overflow-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display font-bold text-lg text-white truncate pr-2">{selectedEmcee.name}</h2>
              <button type="button" className="w-9 h-9 flex items-center justify-center rounded-lg text-white/50 hover:text-white hover:bg-white/10 flex-shrink-0" onClick={() => setSelectedEmcee(null)} aria-label="Close">
                <FaTimes size={18} />
              </button>
            </div>
            <img src={selectedEmcee.image} alt={selectedEmcee.name} className="w-full aspect-[3/4] rounded-xl object-cover border border-rapollo-border mb-4" />
            <p className="text-white/60 text-sm">Hometown: {selectedEmcee.hometown}</p>
            <p className="text-white/60 text-sm">Reppin': {selectedEmcee.reppin}</p>
            <p className="text-white/70 text-sm mt-4 leading-relaxed">{selectedEmcee.background}</p>
          </div>
        )}
      </motion.aside>

      {/* Main content — slides right when panel is open */}
      <motion.main
        className="min-h-screen flex flex-col transition-[margin] duration-300 ease-[cubic-bezier(0.25,0.46,0.45,0.94)]"
        style={{ marginLeft: panelOpen ? PANEL_WIDTH : 0 }}
      >
        <header className="py-16 px-6 border-b border-rapollo-border">
          <div className="max-w-5xl mx-auto">
            <h1 className="font-display font-bold text-2xl md:text-3xl tracking-tight text-white">Featured emcees</h1>
          </div>
        </header>

        <div className="max-w-5xl mx-auto px-6 py-10 flex-1 w-full">
          <div className="flex flex-wrap items-center gap-3 mb-10">
            <input type="text" placeholder="Search emcees..." className="px-4 py-2.5 w-64 bg-rapollo-surface border border-rapollo-border rounded-lg text-white placeholder-white/40 focus:outline-none focus:border-rapollo-accent" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
            <button type="button" className="btn-secondary py-2 text-sm" onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}>Sort {sortOrder === "asc" ? "Z–A" : "A–Z"}</button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pb-20">
            {currentEmcees.length > 0 ? currentEmcees.map((emcee) => (
              <motion.div key={emcee.id} className="card-street p-5 flex gap-4 cursor-pointer" onClick={() => setSelectedEmcee(emcee)} whileHover={{ y: -2 }}>
                <img src={emcee.image} alt={emcee.name} className="w-24 h-24 rounded-lg object-cover flex-shrink-0" />
                <div className="min-w-0 flex-1 text-left">
                  <h2 className="font-semibold text-rapollo-accent">{emcee.name}</h2>
                  <p className="text-white/60 text-sm">Hometown: {emcee.hometown}</p>
                  <p className="text-white/60 text-sm">Reppin': {emcee.reppin}</p>
                  <p className="text-white/50 text-xs mt-2 line-clamp-3">{emcee.background}</p>
                </div>
              </motion.div>
            )) : (
              <p className="text-white/50 col-span-full text-center">No emcees found.</p>
            )}
          </div>

          <div className="flex justify-center items-center gap-4 py-4">
            <button type="button" className="btn-ghost py-2 px-4 disabled:opacity-50" onClick={() => setCurrentPage((p) => p - 1)} disabled={currentPage === 1}><FaChevronLeft /></button>
            <span className="text-white/60 text-sm">{currentPage} / {totalPages || 1}</span>
            <button type="button" className="btn-ghost py-2 px-4 disabled:opacity-50" onClick={() => setCurrentPage((p) => p + 1)} disabled={indexOfLastEmcee >= filteredEmcees.length}><FaChevronRight /></button>
          </div>
        </div>
      </motion.main>
    </div>
  );
};

export default Emcees;
