import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { collection, getDocs, limit, query } from "firebase/firestore";
import { db } from "../firebase";
import { motion } from "framer-motion";
import ParallaxHero from "../components/ParallaxHero";

const Home = () => {
  const [events, setEvents] = useState([]);
  const [emcees, setEmcees] = useState([]);
  const [selectedEmcee, setSelectedEmcee] = useState(null);
  const [products, setProducts] = useState([]);

  useEffect(() => {
    const fetchBestSellers = async () => {
      const snapshot = await getDocs(collection(db, "products"));
      const loaded = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
      setProducts(loaded.sort((a, b) => (b.sales || 0) - (a.sales || 0)).slice(0, 4));
    };
    const fetchEvents = async () => {
      try {
        const snapshot = await getDocs(collection(db, "events"));
        const list = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
        setEvents(list.sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 3));
      } catch (e) {
        console.error("Error fetching events:", e);
      }
    };
    const fetchEmcees = async () => {
      try {
        const q = query(collection(db, "emcees"), limit(6));
        const snapshot = await getDocs(q);
        setEmcees(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
      } catch (e) {
        console.error("Error fetching emcees:", e);
      }
    };
    fetchBestSellers();
    fetchEvents();
    fetchEmcees();
  }, []);

  return (
    <div className="w-full min-h-screen bg-rapollo-dark text-white font-body">
      <ParallaxHero className="bg-rapollo-dark">
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.5 }}
          className="text-white/70 text-sm md:text-base max-w-md mx-auto"
        >
          Where the culture lives.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.4 }}
          className="mt-10 flex flex-wrap justify-center gap-4"
        >
          <Link to="/shop" className="btn-primary px-8 py-3.5">Shop merch</Link>
          <Link to="/events" className="btn-secondary px-8 py-3.5">See events</Link>
        </motion.div>
      </ParallaxHero>

      {/* About - street block */}
      <section className="relative w-full py-28 px-6 bg-rapollo-dark border-t border-rapollo-border overflow-hidden">
        <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: "repeating-linear-gradient(-45deg, transparent, transparent 40px, var(--rapollo-accent) 40px, var(--rapollo-accent) 41px)" }} />
        <div className="relative z-10 max-w-3xl mx-auto text-center">
          <span className="street-label">Who we are</span>
          <h2 className="section-title mt-1">About us</h2>
          <p className="section-subtitle text-base mt-6 leading-relaxed">
          Rapollo is Cebu's pioneering hip-hop battle league, bringing raw and authentic rap culture to the forefront since 2010. What started as underground rap battles among friends has evolved into a movement that champions Cebuano talent and culture.
          </p>
          <Link to="/about" className="btn-secondary mt-10 inline-block px-8 py-3.5">Learn more</Link>
        </div>
      </section>

      {/* Events - eye-catching strip */}
      <section className="w-full py-28 px-6 bg-rapollo-surface relative">
        <div className="absolute left-0 top-0 bottom-0 w-1 bg-rapollo-accent" />
        <div className="max-w-5xl mx-auto">
          <span className="street-label">Next up</span>
          <h2 className="section-title text-left mt-1">Events</h2>
          <p className="text-rapollo-muted mt-3 max-w-xl">Stay updated. Don't miss the next battle.</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-14">
            {events.length > 0 ? (
              events.map((event, i) => (
                <motion.div
                  key={event.id}
                  className="card-street p-0 group"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  whileHover={{ y: -4 }}
                >
                  <Link to="/events" className="block">
                    <div className="aspect-[4/3] overflow-hidden relative">
                      <img src={event.photo} alt={event.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                      <span className="absolute bottom-3 left-3 right-3 font-display font-semibold text-lg text-white">View event</span>
                    </div>
                    <div className="p-5">
                      <h3 className="font-semibold text-white text-lg">{event.name}</h3>
                      <p className="text-white/50 text-sm mt-1 line-clamp-2">{event.description}</p>
                    </div>
                  </Link>
                </motion.div>
              ))
            ) : (
              <p className="text-white/40 col-span-full text-center py-8">No events at the moment.</p>
            )}
          </div>
          <div className="mt-12">
            <Link to="/events" className="btn-primary px-8 py-3.5">View all events</Link>
          </div>
        </div>
      </section>

      {/* Emcees */}
      <section className="w-full py-28 px-6 bg-rapollo-dark border-t border-rapollo-border">
        <div className="max-w-5xl mx-auto">
          <span className="street-label">The mic</span>
          <h2 className="section-title text-center mt-1">Featured emcees</h2>
          <p className="section-subtitle text-center mt-3">Meet the voices reppin' the scene.</p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-14">
            {emcees.slice(0, 6).map((emcee) => (
              <motion.div
                key={emcee.id}
                className="card-street p-5 flex gap-4 cursor-pointer"
                onClick={() => setSelectedEmcee(emcee)}
                whileHover={{ y: -4, borderColor: "rgba(185,28,28,0.5)" }}
              >
                <img src={emcee.image} alt={emcee.name} className="w-20 h-20 rounded-lg object-cover flex-shrink-0 border-2 border-rapollo-border" />
                <div className="min-w-0 flex-1 text-left">
                  <h3 className="font-semibold text-white">{emcee.name}</h3>
                  <p className="text-rapollo-accent text-xs font-medium mt-0.5">{emcee.hometown} · {emcee.reppin}</p>
                  <p className="text-white/40 text-xs mt-2 line-clamp-2">{emcee.background?.slice(0, 80)}...</p>
                </div>
              </motion.div>
            ))}
          </div>
          <div className="text-center mt-12">
            <Link to="/emcees" className="btn-secondary px-8 py-3.5">See all emcees</Link>
          </div>
        </div>

        {/* Emcee modal - modern, bigger */}
        {selectedEmcee && (
          <div
            className="modal-backdrop"
            onClick={() => setSelectedEmcee(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="modal-box modal-box-lg p-8 flex flex-col sm:flex-row gap-8"
              onClick={(e) => e.stopPropagation()}
            >
              <button className="absolute top-6 right-6 text-white/50 hover:text-white text-2xl w-10 h-10 flex items-center justify-center rounded-lg hover:bg-white/10" onClick={() => setSelectedEmcee(null)} aria-label="Close">&times;</button>
              <img src={selectedEmcee.image} alt={selectedEmcee.name} className="w-full sm:w-48 h-48 sm:h-64 rounded-xl object-cover flex-shrink-0 border-2 border-rapollo-border" />
              <div className="min-w-0 flex-1 pt-2">
                <h2 className="font-display font-bold text-2xl text-white">{selectedEmcee.name}</h2>
                <p className="text-rapollo-accent font-medium text-sm mt-1">{selectedEmcee.hometown} · Reppin' {selectedEmcee.reppin}</p>
                <p className="text-white/70 text-sm mt-4 leading-relaxed overflow-y-auto max-h-48 pr-2">{selectedEmcee.background}</p>
              </div>
            </motion.div>
          </div>
        )}
      </section>

      {/* Best sellers + CTA strip */}
      <section className="w-full py-28 px-6 bg-rapollo-surface relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-1 bg-rapollo-accent" />
        <div className="max-w-5xl mx-auto">
          <span className="street-label">Merch</span>
          <h2 className="section-title text-left mt-1">Best sellers</h2>
          <p className="text-rapollo-muted mt-3">Hottest drops. Get yours before they're gone.</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-14">
            {products.map((product) => (
              <Link to="/shop" key={product.id}>
                <motion.div className="card-street p-0 overflow-hidden" whileHover={{ y: -4 }}>
                  <div className="aspect-square">
                    <img src={Array.isArray(product.image) ? product.image[0] : product.image} alt={product.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="p-4">
                    <h3 className="font-medium text-white truncate text-sm">{product.name}</h3>
                    <p className="text-rapollo-accent font-semibold text-sm mt-1">₱{product.price}</p>
                  </div>
                </motion.div>
              </Link>
            ))}
          </div>
          <div className="mt-14 p-8 md:p-10 rounded-xl border border-rapollo-border bg-rapollo-elevated text-center">
            <p className="font-display font-semibold text-xl text-white">Ready to rep?</p>
            <p className="text-white/60 mt-2 text-sm">Shop merch, grab tickets, and stay in the loop.</p>
            <div className="flex flex-wrap justify-center gap-4 mt-6">
              <Link to="/shop" className="btn-primary px-8 py-3.5">Shop now</Link>
              <Link to="/tickets" className="btn-secondary px-8 py-3.5">Get tickets</Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
