import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { FaSearch, FaShoppingCart, FaRuler, FaTimes, FaPlus, FaMinus, FaChevronLeft, FaChevronRight, FaHistory } from "react-icons/fa";
import { db, auth } from "../firebase";
import { collection, getDocs, addDoc } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import Login from "./Login";
import axios from "axios";
import ShopHistory from "./ShopHistory"; 

const Shop = () => {
  const categories = ["All","T-Shirts", "Jackets", "Hoodies", "Cap", "Accessories", "Others"];
  const brands = [
    "All",
    "Atraxia",
    "BLVCK MNL",
    "FlipTop",
    "Rapollo",
    "RealJokes",
    "Uprising",
    "City Boy Outfitters",
    "Ninetynine Clothing",
    "Got Bars",
    "Hypebeat",
    "Turbohectic",
    "Rx Panda",
    "Low Qual",
    "Payaso",
    "Greedy Bastard",
    "Rebel Doggs Merch",
    "Krwn Manila"];
    const sizes = ["XS", "S", "M", "L", "XL", "XXL", "3XL"];
    
  const [searchTerm, setSearchTerm] = useState("");
  const [showHistory, setShowHistory] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedBrand, setSelectedBrand] = useState("All");
  const [cart, setCart] = useState([]);
  const [showCart, setShowCart] = useState(false);
  const [products, setProducts] = useState([]);
  const [selectedSizes, setSelectedSizes] = useState({});
  const [showSizeChart, setShowSizeChart] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const auth = getAuth();
  const [showAuthAlert, setShowAuthAlert] = useState(false);
  const navigate = useNavigate();
  const [showImageModal, setShowImageModal] = useState(false);
  const [selectedImage, setSelectedImage] = useState("");
  
  const closeAllModals = () => {
    setShowSizeChart(false);
    setShowHistory(false);
    setShowCart(false);
  };
  
  const openImageModal = (image) => {
    setSelectedImage(image);
    setShowImageModal(true);
  };

  const closeImageModal = () => {
    setShowImageModal(false);
  };

  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  const [formData, setFormData] = useState({
    customerName: "",
    email: "",
    phone: "",
    shippingAddress: "",
    paymentMethod: "",
    itemsPurchased: [], 
  });  

  useEffect(() => {
    const fetchProducts = async () => {
      const productsCollection = collection(db, "products");
      const snapshot = await getDocs(productsCollection);
      const loadedProducts = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setProducts(loadedProducts);
    };

    fetchProducts();
  }, []);

  const selectSize = (productId, size) => {
    setSelectedSizes((prev) => ({
      ...prev,
      [productId]: size,
    }));
  };

  const addToCart = (product) => {
    const selectedSize = selectedSizes[product.id] || "M";
    const existingItemIndex = cart.findIndex(
      (item) => item.id === product.id && item.size === selectedSize
    );

    if (existingItemIndex !== -1) {
      const updatedCart = [...cart];
      updatedCart[existingItemIndex].quantity += 1;
      setCart(updatedCart);
    } else {
      setCart((prev) => [...prev, { ...product, size: selectedSize, quantity: 1 }]);
    }
  };

  const increaseQuantity = (index) => {
    const updatedCart = [...cart];
    updatedCart[index].quantity += 1;
    setCart(updatedCart);
  };

  const decreaseQuantity = (index) => {
    const updatedCart = [...cart];
    if (updatedCart[index].quantity > 1) {
      updatedCart[index].quantity -= 1;
    } else {
      updatedCart.splice(index, 1);
    }
    setCart(updatedCart);
  };

  const totalAmount = cart.reduce((total, item) => total + item.price * item.quantity, 0);

  const filteredProducts = products.filter((product) => {
    return (
      (selectedCategory === "All" || product.category === selectedCategory) &&
      (selectedBrand === "All" || product.brand === selectedBrand) &&
      product.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
  
    if (!formData.customerName || !formData.email || !formData.phone || !formData.paymentMethod || !formData.shippingAddress) {
      alert("Please complete all fields.");
      return;
    }
  
    const transactionId = `TXN-${Date.now()}`; 
  
    const itemNames = cart.map(item => item.name);
  
    const orderData = {
      transactionId,
      customerName: formData.customerName,
      email: formData.email,
      phone: formData.phone,
      shippingAddress: formData.shippingAddress,
      paymentMethod: formData.paymentMethod,
      itemsPurchased: itemNames, 
      cartItems: cart.map(item => ({
        productId: item.id,
        name: item.name,
        size: item.size,
        quantity: item.quantity,
        price: item.price,
      })),
      totalAmount,
      orderDate: new Date().toISOString(),
      orderType: "shop", // ✅ This ensures the backend processes it as a shop order
    };
    
    try {
      await addDoc(collection(db, "solditems"), orderData);
      console.log("Order successfully added to Firestore!");
    
      sendEmailConfirmation(orderData);
    
      setCart([]);
      setFormData({
        customerName: "",
        email: "",
        phone: "",
        shippingAddress: "",
        paymentMethod: "",
        itemsPurchased: [],
      });
    
      setShowPaymentModal(false);
      setShowConfirmation(true);
    } catch (error) {
      console.error("Error adding order: ", error);
    }    
  };

  const panelOpen = showSizeChart || showHistory || showCart;
  const PANEL_WIDTH = 320;

  const fabClass = "p-2.5 rounded-xl border border-white/15 bg-rapollo-elevated/80 text-white/80 hover:border-rapollo-accent/50 hover:text-white transition-all duration-200";

  return (
    <div className="min-h-screen w-full bg-rapollo-dark text-white font-body">
      {/* Left slide-in panel: size chart / history / cart — no overlap, content shifts right */}
      <motion.aside
        className="fixed left-0 top-0 bottom-0 z-40 bg-rapollo-elevated border-r border-rapollo-border shadow-xl flex flex-col overflow-hidden pt-20"
        style={{ width: PANEL_WIDTH }}
        initial={false}
        animate={{ x: panelOpen ? 0 : -PANEL_WIDTH }}
        transition={{ type: "tween", duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
      >
        {showSizeChart && (
          <div className="flex flex-col h-full p-5 overflow-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display font-bold text-lg text-white">Size chart</h2>
              <button type="button" className="w-9 h-9 flex items-center justify-center rounded-lg text-white/50 hover:text-white hover:bg-white/10" onClick={closeAllModals}><FaTimes size={18} /></button>
            </div>
            <p className="text-white/60 text-xs mb-3">Chest & height in inches</p>
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b border-rapollo-border">
                  <th className="text-left py-2.5 px-3 font-semibold text-white">Size</th>
                  <th className="text-right py-2.5 px-3 font-semibold text-white">Chest</th>
                  <th className="text-right py-2.5 px-3 font-semibold text-white">Height</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { size: "XS", chest: 37, height: 26 },
                  { size: "S", chest: 40, height: 27 },
                  { size: "M", chest: 42, height: 28 },
                  { size: "L", chest: 44, height: 29 },
                  { size: "XL", chest: 46, height: 30 },
                  { size: "XXL", chest: 48, height: 31 },
                  { size: "3XL", chest: 50, height: 32 },
                  { size: "4XL", chest: 52, height: 33 },
                ].map((row) => (
                  <tr key={row.size} className="border-b border-rapollo-border/70">
                    <td className="py-2.5 px-3 font-medium text-white">{row.size}</td>
                    <td className="py-2.5 px-3 text-right text-white/90">{row.chest}"</td>
                    <td className="py-2.5 px-3 text-right text-white/90">{row.height}"</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {showHistory && !showSizeChart && (
          <div className="flex flex-col h-full p-5">
            <ShopHistory onClose={closeAllModals} inline />
          </div>
        )}
        {showCart && !showSizeChart && !showHistory && (
          <div className="flex flex-col h-full p-5 overflow-hidden">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display font-bold text-lg text-white">Cart</h2>
              <button type="button" className="w-9 h-9 flex items-center justify-center rounded-lg text-white/50 hover:text-white hover:bg-white/10" onClick={closeAllModals}><FaTimes size={18} /></button>
            </div>
            {cart.length === 0 ? (
              <p className="text-white/50 text-sm">Your cart is empty.</p>
            ) : (
              <>
                <ul className="space-y-4 overflow-y-auto flex-1 min-h-0 pr-1">
                  {cart.map((item, index) => (
                    <li key={index} className="flex justify-between items-center border-b border-rapollo-border pb-3">
                      <div className="min-w-0">
                        <p className="font-medium text-white text-sm truncate">{item.name}</p>
                        <p className="text-xs text-white/50">Size: {item.size}</p>
                        <p className="text-sm font-bold text-rapollo-accent">₱{item.price * item.quantity}</p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button type="button" className="p-1.5 bg-white/10 rounded-lg text-white hover:bg-white/20" onClick={() => decreaseQuantity(index)}><FaMinus className="text-xs" /></button>
                        <span className="font-medium w-5 text-center text-sm">{item.quantity}</span>
                        <button type="button" className="p-1.5 bg-white/10 rounded-lg text-white hover:bg-white/20" onClick={() => increaseQuantity(index)}><FaPlus className="text-xs" /></button>
                      </div>
                    </li>
                  ))}
                </ul>
                <p className="text-lg font-bold mt-4 text-white pt-3 border-t border-rapollo-border">Total: ₱{totalAmount}</p>
                <button type="button" className="btn-primary w-full py-2.5 mt-4 text-sm" onClick={() => { if (!auth.currentUser) { setShowLoginModal(true); return; } setShowPaymentModal(true); }}>
                  Proceed to Payment
                </button>
                {showLoginModal && <Login showAsModal={true} onClose={() => setShowLoginModal(false)} />}
              </>
            )}
          </div>
        )}
      </motion.aside>

      {/* Main content — slides right when panel is open */}
      <motion.main
        className="min-h-screen flex flex-col transition-[margin] duration-300 ease-[cubic-bezier(0.25,0.46,0.45,0.94)]"
        style={{ marginLeft: panelOpen ? PANEL_WIDTH : 0 }}
      >
        <header className="py-12 px-6 border-b border-rapollo-border">
          <div className="max-w-5xl mx-auto">
            <h1 className="font-display font-bold text-2xl md:text-3xl tracking-tight text-white">Da Konsept Store</h1>
            <p className="text-rapollo-muted mt-1 text-sm">Streetwear & merch</p>
          </div>
        </header>

        <div className="max-w-5xl mx-auto px-6 py-10 flex-1 w-full">
          <div className="flex flex-wrap items-center gap-3 mb-10">
            <input
              type="text"
              placeholder="Search items..."
              className="px-4 py-2.5 w-64 bg-rapollo-elevated border border-white/10 rounded-lg text-white placeholder-white/40 focus:outline-none focus:border-rapollo-accent transition-colors"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <select
              className="px-4 py-2.5 bg-rapollo-elevated border border-white/10 rounded-lg text-white focus:outline-none focus:border-rapollo-accent w-36"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
            <select
              className="px-4 py-2.5 bg-rapollo-elevated border border-white/10 rounded-lg text-white focus:outline-none focus:border-rapollo-accent w-40"
              value={selectedBrand}
              onChange={(e) => setSelectedBrand(e.target.value)}
            >
              {brands.map((brand) => (
                <option key={brand} value={brand}>{brand}</option>
              ))}
            </select>
          </div>

          <div className="fixed bottom-6 right-6 flex flex-col gap-2 z-[100]" aria-label="Size chart, History, Cart">
            <div className="relative group">
              <button type="button" className={`${fabClass} ${showSizeChart ? "border-rapollo-accent/60 text-white bg-rapollo-accent/20" : ""}`} onClick={() => { closeAllModals(); setShowSizeChart(true); }}>
                <FaRuler className="text-lg" />
              </button>
              <span className="absolute right-full top-1/2 -translate-y-1/2 mr-2 bg-rapollo-elevated border border-white/10 text-white text-xs px-2 py-1 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">Size chart</span>
            </div>
            <div className="relative group">
              <button type="button" className={`${fabClass} ${showHistory ? "border-rapollo-accent/60 text-white bg-rapollo-accent/20" : ""}`} onClick={() => { closeAllModals(); setShowHistory(true); }}>
                <FaHistory className="text-lg" />
              </button>
              <span className="absolute right-full top-1/2 -translate-y-1/2 mr-2 bg-rapollo-elevated border border-white/10 text-white text-xs px-2 py-1 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">History</span>
            </div>
            <div className="relative group">
              <button type="button" className={`${fabClass} relative ${showCart ? "border-rapollo-accent/60 text-white bg-rapollo-accent/20" : ""}`} onClick={() => { closeAllModals(); setShowCart(true); }}>
                <FaShoppingCart className="text-lg" />
                {cart.length > 0 && <span className="absolute -top-0.5 -right-0.5 bg-rapollo-accent text-white text-[10px] font-bold rounded-full min-w-[16px] h-4 flex items-center justify-center px-1">{cart.length}</span>}
              </button>
              <span className="absolute right-full top-1/2 -translate-y-1/2 mr-2 bg-rapollo-elevated border border-white/10 text-white text-xs px-2 py-1 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">Cart</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pb-28">
          {filteredProducts.map((product) => (
            <motion.div key={product.id} className="card-street p-4 flex flex-col sm:flex-row gap-4" whileHover={{ y: -2 }}>
              <img
                src={Array.isArray(product.image) && product.image.length ? product.image[0] : product.image}
                alt={product.name}
                className="w-full sm:w-2/5 h-48 object-cover rounded-lg cursor-pointer flex-shrink-0"
                onClick={() => openImageModal(Array.isArray(product.image) ? product.image[0] : product.image)}
              />
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-white truncate">{product.name}</h3>
                <p className="text-white/60 text-sm">{product.brand}</p>
                <p className="text-rapollo-accent font-bold mt-1">₱{product.price}</p>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {sizes.map((size) => (
                    <button
                      key={size}
                      type="button"
                      className={`px-2 py-1 rounded-lg text-xs font-medium transition-colors ${
                        selectedSizes[product.id] === size ? "bg-rapollo-accent text-white" : "bg-white/10 text-white/80 hover:bg-white/20"
                      }`}
                      onClick={() => selectSize(product.id, size)}
                    >
                      {size}
                    </button>
                  ))}
                </div>
                <button type="button" className="mt-3 w-full btn-primary py-2 text-sm" onClick={() => addToCart(product)}>
                  Add to Cart
                </button>
              </div>
            </motion.div>
          ))}
        </div>

          {/* Payment, login, confirmation overlays — kept at root so they work from cart panel */}
          {showPaymentModal && (
            <div className="modal-backdrop">
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                className="modal-box modal-box-xl p-8 flex flex-col md:flex-row gap-8 relative"
                onClick={(e) => e.stopPropagation()}
              >
                <button type="button" className="absolute top-6 right-6 text-white/50 hover:text-white w-10 h-10 flex items-center justify-center rounded-lg hover:bg-white/10" onClick={() => setShowPaymentModal(false)}><FaTimes size={22} /></button>
                <div className="flex-1 min-w-0">
                  <h2 className="font-display font-bold text-xl text-rapollo-accent mb-6">Payment details</h2>
                  <form className="flex flex-col gap-3" onSubmit={handleSubmit}>
                    {["customerName", "shippingAddress", "email", "phone"].map((field) => (
                      <div key={field} className="flex flex-col">
                        <label className="text-sm font-medium text-white/70 text-left">
                          {field === "customerName" ? "Full Name" : field === "shippingAddress" ? "Shipping Address" : field === "email" ? "Email" : "Phone"}
                        </label>
                        <input type={field === "email" ? "email" : "text"} name={field} className="p-3 w-full bg-rapollo-dark border border-rapollo-border rounded-lg text-white focus:outline-none focus:border-rapollo-accent" value={formData[field]} onChange={handleChange} />
                      </div>
                    ))}
                    <div className="flex flex-col">
                      <label className="text-sm font-medium text-white/70 text-left">Payment Method</label>
                      <select name="paymentMethod" className="p-3 w-full bg-rapollo-dark border border-rapollo-border rounded-lg text-white focus:outline-none focus:border-rapollo-accent" value={formData.paymentMethod} onChange={handleChange}>
                        <option value="">Select</option>
                        <option value="Cash on Delivery">Via LBC - PICK-UP</option>
                        <option value="GCash">GCash</option>
                      </select>
                    </div>
                    {formData.paymentMethod === "GCash" && (
                      <div className="flex flex-col">
                        <label className="text-sm font-medium text-white/70 text-left">Upload GCash Receipt</label>
                        <input type="file" name="receipt" accept="image/*" className="p-3 w-full bg-rapollo-dark border border-rapollo-border rounded-lg text-white/80 text-sm" onChange={(e) => setFormData({ ...formData, receipt: e.target.files?.[0] })} />
                      </div>
                    )}
                    <button type="submit" className="btn-primary w-full py-3.5 mt-4">Confirm Payment</button>
                  </form>
                </div>
                <div className="bg-rapollo-surface p-6 rounded-xl flex-1 border border-rapollo-border min-w-0">
                  <h2 className="font-display font-bold text-lg text-rapollo-accent mb-4">Your cart</h2>
                  <div className="max-h-72 overflow-y-auto space-y-4">
                    {cart.length === 0 ? <p className="text-white/50 text-sm">Cart is empty.</p> : cart.map((item, i) => (
                      <div key={i} className="flex items-center gap-4 border-b border-rapollo-border pb-3">
                        <img src={Array.isArray(item.image) ? item.image[0] : item.image} alt={item.name} className="w-16 h-16 object-cover rounded-lg" />
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-white truncate">{item.name}</p>
                          <p className="text-white/50 text-sm">₱{item.price} × {item.quantity}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <p className="font-bold mt-4 text-lg text-white">Total: ₱{totalAmount}</p>
                  <p className="text-white/50 text-xs mt-2">We use LBC for orders outside Cebu City.</p>
                  {formData.paymentMethod === "GCash" && (
                    <div className="mt-4 text-center">
                      <p className="text-rapollo-accent font-semibold text-sm">Scan to pay (GCash)</p>
                      <img src="/src/assets/rapolloqr.png" alt="GCash QR" className="w-36 h-36 mx-auto mt-2 rounded-xl border border-rapollo-border" />
                    </div>
                  )}
                </div>
              </motion.div>
            </div>
          )}
          {showAuthAlert && (
            <div className="modal-backdrop">
              <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="modal-box p-8 text-center max-w-md">
                <h2 className="font-display font-bold text-xl text-rapollo-accent">Hold up</h2>
                <p className="mt-4 text-white/80">Sign in before checkout.</p>
                <button type="button" className="btn-primary w-full mt-6 py-3.5" onClick={() => setShowAuthAlert(false)}>Got it</button>
              </motion.div>
            </div>
          )}
          {showConfirmation && (
            <div className="modal-backdrop">
              <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="modal-box p-8 text-center max-w-md">
                <h2 className="font-display font-bold text-xl text-rapollo-accent">Order confirmed</h2>
                <p className="mt-4 text-white/80">Thank you for your order.</p>
                <button type="button" className="btn-primary w-full mt-6 py-3.5" onClick={() => setShowConfirmation(false)}>Done</button>
              </motion.div>
            </div>
          )}
          {showImageModal && (
            <div className="modal-backdrop" onClick={closeImageModal}>
              <div className="modal-box modal-box-lg p-6 relative" onClick={(e) => e.stopPropagation()}>
                <button type="button" className="absolute top-6 right-6 text-white/50 hover:text-white w-10 h-10 flex items-center justify-center rounded-lg hover:bg-white/10" onClick={closeImageModal}><FaTimes size={22} /></button>
                <img src={Array.isArray(selectedImage) ? selectedImage[0] : selectedImage} alt="Product" className="w-full rounded-xl" />
              </div>
            </div>
          )}
        </div>
      </motion.main>
    </div>
  );
};

export default Shop;
