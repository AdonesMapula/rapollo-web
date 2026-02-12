import React, { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebase"; 
import { motion, AnimatePresence } from "framer-motion";
import { FaChevronLeft, FaChevronRight, FaPlayCircle, FaTimes } from "react-icons/fa";

const Events = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;
  const [searchQuery, setSearchQuery] = useState("");
  const [events, setEvents] = useState([]);
  const [filteredEvents, setFilteredEvents] = useState([]);
  const indexOfLastEvent = currentPage * itemsPerPage;
  const indexOfFirstEvent = indexOfLastEvent - itemsPerPage;
  const currentEvents = filteredEvents.slice(indexOfFirstEvent, indexOfLastEvent);
  const totalPages = Math.ceil(filteredEvents.length / itemsPerPage);
  const [selectedYear, setSelectedYear] = useState("All");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [youtubeEvent, setYoutubeEvent] = useState(null);
  const [playlistItems, setPlaylistItems] = useState([]);
  const [playlistLoading, setPlaylistLoading] = useState(false);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, "events"));
        const eventList = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setEvents(eventList);
        setFilteredEvents(eventList);
      } catch (error) {
        console.error("Error fetching events:", error);
      }
    };

    fetchEvents();
  }, []);

  const years = [...new Set(events.map((event) => new Date(event.year).getFullYear()))].sort((a, b) => b - a);

  useEffect(() => {
    let updatedEvents = events;
  
    if (selectedYear !== "All") {
      updatedEvents = updatedEvents.filter((event) => 
        new Date(event.year).getFullYear().toString() === selectedYear
      );
    }
  
    if (searchQuery) {
      updatedEvents = updatedEvents.filter((event) =>
        event.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        event.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
  
    setFilteredEvents(updatedEvents);
  }, [selectedYear, searchQuery, events]);
  

  const events2024 = events.filter((event) => new Date(event.year).getFullYear() === 2024);

  // Fetch playlist items from YouTube Data API when panel opens
  useEffect(() => {
    if (!youtubeEvent?.youtubePlaylistId) {
      setPlaylistItems([]);
      setPlaylistLoading(false);
      return;
    }
    const apiKey = import.meta.env.VITE_YOUTUBE_API_KEY;
    if (!apiKey) {
      setPlaylistItems([]);
      setPlaylistLoading(false);
      return;
    }
    let cancelled = false;
    setPlaylistLoading(true);
    setPlaylistItems([]);
    const fetchPlaylist = async () => {
      try {
        const res = await fetch(
          `https://www.googleapis.com/youtube/v3/playlistItems?part=snippet&playlistId=${encodeURIComponent(youtubeEvent.youtubePlaylistId)}&maxResults=50&key=${apiKey}`
        );
        const data = await res.json();
        if (cancelled || !data.items) return;
        const items = data.items
          .filter((i) => i.snippet?.resourceId?.videoId)
          .map((i) => ({
            videoId: i.snippet.resourceId.videoId,
            title: i.snippet.title || "Video",
            thumbnail: i.snippet.thumbnails?.default?.url || i.snippet.thumbnails?.medium?.url || "",
            position: i.snippet.position ?? 0,
          }));
        setPlaylistItems(items);
      } catch (e) {
        if (!cancelled) setPlaylistItems([]);
      } finally {
        if (!cancelled) setPlaylistLoading(false);
      }
    };
    fetchPlaylist();
    return () => { cancelled = true; };
  }, [youtubeEvent?.youtubePlaylistId]);

  const nextSlide = () => setCurrentIndex((prev) => (prev + 1) % events2024.length);
  const prevSlide = () => setCurrentIndex((prev) => (prev - 1 + events2024.length) % events2024.length);

  const panelOpen = !!youtubeEvent;
  const PANEL_WIDTH = 420;

  return (
    <div className="min-h-screen w-full bg-rapollo-dark text-white font-body">
      {/* Left slide-in panel: event name + YouTube playlist — content shifts right, no overlay */}
      <motion.aside
        className="fixed left-0 top-0 bottom-0 z-40 bg-rapollo-elevated border-r border-rapollo-border shadow-xl flex flex-col overflow-hidden pt-20"
        style={{ width: PANEL_WIDTH }}
        initial={false}
        animate={{ x: panelOpen ? 0 : -PANEL_WIDTH }}
        transition={{ type: "tween", duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
      >
        {youtubeEvent && (
          <div className="flex flex-col h-full p-5 overflow-hidden">
            <div className="flex items-center justify-between gap-2 mb-4 flex-shrink-0">
              <h2 className="font-display font-bold text-lg text-white truncate">{youtubeEvent.name}</h2>
              <button type="button" className="w-9 h-9 flex items-center justify-center rounded-lg text-white/50 hover:text-white hover:bg-white/10 flex-shrink-0" onClick={() => setYoutubeEvent(null)} aria-label="Close">
                <FaTimes size={18} />
              </button>
            </div>
            <div className="rounded-xl overflow-hidden border border-rapollo-border flex-shrink-0" style={{ aspectRatio: "16/9" }}>
              <iframe
                className="w-full h-full"
                src={`https://www.youtube.com/embed?listType=playlist&list=${youtubeEvent.youtubePlaylistId}`}
                title={youtubeEvent.name}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
            <div className="mt-3 flex flex-col min-h-0 flex-1 overflow-hidden">
              <p className="text-white/70 text-xs font-semibold mb-2 flex-shrink-0">Playlist</p>
              <div className="overflow-y-auto flex-1 min-h-0 pr-1 space-y-2">
                {playlistLoading && <p className="text-white/50 text-sm">Loading playlist…</p>}
                {!playlistLoading && playlistItems.length === 0 && <p className="text-white/50 text-sm">No videos in playlist.</p>}
                {playlistItems.map((item) => (
                  <a
                    key={item.videoId}
                    href={`https://www.youtube.com/watch?v=${item.videoId}&list=${youtubeEvent.youtubePlaylistId}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex gap-2 p-2 rounded-lg bg-white/5 border border-transparent hover:border-rapollo-border hover:bg-white/10 transition-colors"
                  >
                    <img src={item.thumbnail} alt="" className="w-16 h-9 object-cover rounded flex-shrink-0" />
                    <span className="text-white/90 text-xs line-clamp-2 flex-1 min-w-0">{item.title}</span>
                  </a>
                ))}
              </div>
            </div>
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
            <h1 className="font-display font-bold text-2xl md:text-3xl tracking-tight text-white">Recent events</h1>
            <p className="text-rapollo-muted mt-2 text-sm">Stay updated. Don't miss out.</p>
          </div>
        </header>

        <div className="max-w-5xl mx-auto px-6 py-10 flex-1 w-full">
          {events2024.length > 0 && (
            <div className="relative w-full max-w-2xl mx-auto mb-10">
              <AnimatePresence mode="wait">
                <motion.div key={currentIndex} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.4 }} className="relative">
                  <img src={events2024[currentIndex].photo} alt={events2024[currentIndex].name} className="w-full aspect-video object-cover rounded-xl border border-rapollo-border" />
                </motion.div>
              </AnimatePresence>
              {events2024.length > 1 && (
                <div className="absolute top-1/2 left-0 right-0 flex justify-between px-2 -translate-y-1/2">
                  <button type="button" onClick={prevSlide} className="p-2 bg-rapollo-elevated border border-rapollo-border rounded-full text-white hover:bg-rapollo-accent transition-colors">❮</button>
                  <button type="button" onClick={nextSlide} className="p-2 bg-rapollo-elevated border border-rapollo-border rounded-full text-white hover:bg-rapollo-accent transition-colors">❯</button>
                </div>
              )}
            </div>
          )}

          <div className="flex flex-col lg:flex-row gap-6 bg-rapollo-surface border border-rapollo-border rounded-xl p-6">
            <div className="flex-1 min-w-0">
              <input type="text" placeholder="Search events..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full mb-4 px-4 py-2.5 bg-rapollo-dark border border-rapollo-border rounded-lg text-white placeholder-white/40 focus:outline-none focus:border-rapollo-accent" />
              <h2 className="font-display font-semibold text-xl text-white mb-4">Events gallery</h2>
              {filteredEvents.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="border-b border-white/10">
                        <th className="p-3 text-white/80 text-left text-sm font-semibold">Photo</th>
                        <th className="p-3 text-white/80 text-left text-sm font-semibold">Event</th>
                        <th className="p-3 text-white/80 text-left text-sm font-semibold hidden md:table-cell">Description</th>
                        <th className="p-3 text-white/80 text-center text-sm font-semibold">Play</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentEvents.map((event) => (
                        <tr key={event.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                          <td className="p-3"><img src={event.photo} alt={event.name} className="w-24 h-14 object-cover rounded-lg" /></td>
                          <td className="p-3 font-medium text-white">{event.name}</td>
                          <td className="p-3 text-white/60 text-sm hidden md:table-cell max-w-xs truncate">{event.description}</td>
                          <td className="p-3 text-center">
                            <button type="button" className="text-rapollo-accent hover:text-red-400 text-2xl" onClick={() => setYoutubeEvent(event)}><FaPlayCircle /></button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-white/50">No events for {selectedYear}.</p>
              )}
            </div>

            <div className="flex lg:flex-col gap-2 lg:w-32 flex-shrink-0">
              <button type="button" onClick={() => setSelectedYear("All")} className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${selectedYear === "All" ? "bg-rapollo-accent text-white" : "bg-white/10 text-white/70 hover:bg-white/20"}`}>All</button>
              {years.map((year) => (
                <button type="button" key={year} onClick={() => setSelectedYear(year.toString())} className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${selectedYear === year.toString() ? "bg-rapollo-accent text-white" : "bg-white/10 text-white/70 hover:bg-white/20"}`}>{year}</button>
              ))}
            </div>
          </div>

          <div className="flex justify-center items-center gap-4 py-6">
            <button type="button" onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))} disabled={currentPage === 1} className="btn-ghost py-2 px-4 disabled:opacity-50"><FaChevronLeft /></button>
            <span className="text-white/60 text-sm">{currentPage} / {totalPages || 1}</span>
            <button type="button" onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))} disabled={currentPage === totalPages} className="btn-ghost py-2 px-4 disabled:opacity-50"><FaChevronRight /></button>
          </div>
        </div>
      </motion.main>
    </div>
  );
};

export default Events;
