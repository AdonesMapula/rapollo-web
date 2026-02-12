import React, { useState, useEffect } from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { db } from "../firebase";
import axios from "axios";
import { collection, getDocs, addDoc, doc, updateDoc } from "firebase/firestore";
import { motion } from "framer-motion";
import { getAuth } from "firebase/auth";
import Login from "./Login";

const Tickets = () => {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    quantity: "",
    paymentMethod: "",
  });

  const [showConfirm, setShowConfirm] = useState(false);
  const [eventData, setEventData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [imageFile, setImageFile] = useState(null);
  const auth = getAuth();
  const [showAuthAlert, setShowAuthAlert] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);

  useEffect(() => {
    const fetchEventData = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, "tickets"));
        if (!querySnapshot.empty) {
          const event = querySnapshot.docs[0].data(); 
          setEventData(event);
        }
      } catch (error) {
        console.error("Error fetching event data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchEventData();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "quantity" && /^\d{0,4}$/.test(value)) {
      setFormData({ ...formData, [name]: value });
    } else if (name === "phone" && /^[\d+\-\s]{0,15}$/.test(value)) {
      setFormData({ ...formData, [name]: value });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!auth.currentUser) {
      setShowAuthAlert(true); 
      return;
    }
  
    setShowConfirm(true);
  };
  

  const handleImageUpload = async () => {
    if (!imageFile) return null;
  
    const formData = new FormData();
    formData.append("file", imageFile);
    formData.append("upload_preset", "bshhhijy");
    formData.append("folder", "gcash_receipt");
  
    try {
      console.log("Uploading image...");
      const response = await axios.post(
        "https://api.cloudinary.com/v1_1/dznhei4mc/image/upload",
        formData
      );
      console.log("Upload successful:", response.data.secure_url);
      return response.data.secure_url;
    } catch (error) {
      console.error("Cloudinary upload error:", error.response?.data || error);
      alert("Image upload failed. Check console for details.");
      return null;
    }
  };

  const handleConfirm = async () => {
    setShowConfirm(false);
    let uploadedImageUrl = null;
  
    if (imageFile) {
      uploadedImageUrl = await handleImageUpload();
      if (!uploadedImageUrl) {
        toast.error("❌ Failed to upload receipt.");
        return;
      }
    }
  
    try {
      await addDoc(collection(db, "soldtickets"), {
        fullName: formData.fullName,
        email: formData.email,
        phone: formData.phone,
        quantity: Number(formData.quantity),
        paymentMethod: formData.paymentMethod,
        eventName: eventData?.eventName || "Unknown",
        eventDate: eventData?.eventDate || "Unknown",
        venue: eventData?.venue || "Unknown",
        ticketPrice: eventData?.ticketPrice || 0,
        purchaseDate: new Date().toISOString(),
        status: "Pending",
        receiptURL: uploadedImageUrl || "",
      });
  
      await axios.post("http://localhost:5000/send-email", {
        fullName: formData.fullName,
        email: formData.email,
        phone: formData.phone,
        quantity: formData.quantity,
        paymentMethod: formData.paymentMethod,
        eventName: eventData?.eventName || "Unknown",
        eventDate: eventData?.eventDate || "Unknown",
        venue: eventData?.venue || "Unknown",
        ticketPrice: eventData?.ticketPrice || 0,
        receiptURL: uploadedImageUrl || "",
        orderType: "ticket",
      });
  
      toast.success("🎟️ Ticket order confirmed and email sent!", { position: "top-center" });
  
      setFormData({
        fullName: "",
        email: "",
        phone: "",
        quantity: "",
        paymentMethod: "",
      });
  
    } catch (error) {
      console.error("Error saving ticket order:", error);
      toast.error(`❌ Failed to place order: ${error.message}`);
    }
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-white">Loading event details...</div>;
  }

  if (!eventData) {
    return <div className="min-h-screen flex items-center justify-center text-white">No event data found.</div>;
  }

  return (
    <div className="min-h-screen text-white bg-rapollo-dark font-body">
      <ToastContainer />
      <header className="py-12 px-6 border-b border-rapollo-border">
        <div className="max-w-5xl mx-auto">
          <h1 className="font-display font-bold text-2xl md:text-3xl tracking-tight text-white">Tickets</h1>
        </div>
      </header>
      <div className={`max-w-5xl mx-auto p-6 md:p-10 w-full flex flex-col md:flex-row gap-10 transition-all duration-300 ${showConfirm ? "blur-sm" : ""}`}>
        <div className="md:w-1/2 bg-rapollo-surface border border-rapollo-border rounded-xl p-6 text-left">
          <h2 className="font-display font-semibold text-xl text-rapollo-accent mb-4">Event details</h2>
          <p className="text-white/90"><span className="font-semibold text-white">Event:</span> {eventData.eventName}</p>
          <p className="text-white/90 mt-2"><span className="font-semibold text-white">Date & Time:</span> {new Date(eventData.eventDate).toLocaleString()}</p>
          <p className="text-white/90 mt-2"><span className="font-semibold text-white">Location:</span> {eventData.venue}</p>
          <p className="text-rapollo-accent font-bold mt-2">₱{eventData.ticketPrice}</p>
          <img src={eventData.imageURL} alt="Event" className="mt-4 w-full rounded-lg" />
        </div>

        <div className="md:w-1/2 bg-rapollo-surface border border-rapollo-border rounded-xl p-8">
          <h2 className="font-display font-semibold text-xl text-center text-white mb-2">Get your ticket</h2>
          <p className="text-white/60 text-sm text-center mb-4">Fill out the form below.</p>
          <p className="text-rapollo-accent font-semibold mb-4">Only {eventData.totalTickets} tickets left.</p>
          
          <form className="flex flex-col gap-7" onSubmit={handleSubmit}>
            {["fullName", "email", "phone", "quantity"].map((field, index) => (
              <div key={index} className="relative">
                <input
                  type={field === "email" ? "email" : field === "phone" || field === "quantity" ? "number" : "text"}
                  name={field}
                  placeholder=" "
                  className="p-3 bg-zinc-900 border border-white/50 rounded-md focus:outline-none text-white w-full peer"
                  value={formData[field]}
                  onChange={handleChange}
                />
                <label
                  className="absolute left-3 -top-4 text-xs text-gray-400 transition-all peer-placeholder-shown:top-3.5 peer-placeholder-shown:text-base peer-placeholder-shown:text-gray-500 peer-focus:-top-4 peer-focus:text-xs peer-focus:text-white"
                >
                  {field === "fullName" ? "Full Name (First Name, Last Name)" :
                  field === "email" ? "Email Address" :
                  field === "phone" ? "Phone Number" :
                  "Quantity of Tickets"}
                </label>

              </div>
            ))}

            <label className="block text-xs left-3 text-left font-medium text-gray-400 -mb-7 -mt-5">
              <span className="text-black">--</span> Payment Method</label>

            <select
              name="paymentMethod"
              className="p-3 bg-zinc-900 border border-white/50 rounded-md focus:outline-none text-white w-full"
              value={formData.paymentMethod}
              onChange={handleChange}
            >
              <option value="">Select Payment Method</option>
              <option value="Cash on Delivery">Cash on Delivery</option>
              <option value="GCash">GCash</option>
            </select>


            {formData.paymentMethod === "GCash" && (
              <div>
                <img src="src\assets\rapolloqr.png" alt="GCash QR Code" className="w-32 mx-auto mb-2" />
                <label className="block text-sm font-medium text-white">Scan QR above and Upload GCash Receipt</label>
                <input
                  type="file"
                  name="receipt"
                  accept="image/*"
                  className="p-2 bg-red-600 border hover:bg-red-700 border-red-500 rounded-md focus:outline-none w-full"
                  onChange={(e) => setImageFile(e.target.files[0])}
                />
              </div>
            )}

            <div>
              <button
                type="submit"
                className="btn-primary w-full py-3 mt-4"
                onClick={(e) => {
                  if (!auth.currentUser) {
                    e.preventDefault();
                    setShowLoginModal(true);
                  }
                }}
              >
                Submit
              </button>
              {showLoginModal && <Login showAsModal={true} onClose={() => setShowLoginModal(false)} />}
            </div>
          </form>
        </div>

      </div>
      {showAuthAlert && (
        <div className="modal-backdrop">
          <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="modal-box p-8 text-center max-w-md z-10">
            <h2 className="font-display font-bold text-xl text-rapollo-accent">Sign in required</h2>
            <p className="mt-4 text-white/80">Sign in before purchasing tickets.</p>
            <button type="button" className="btn-primary w-full mt-6 py-3.5" onClick={() => setShowAuthAlert(false)}>Got it</button>
          </motion.div>
        </div>
      )}

      {showConfirm && (
        <div className="modal-backdrop">
          <div className="modal-box p-8 text-center max-w-md z-10">
            <h3 className="font-display font-bold text-xl text-rapollo-accent">Confirm order</h3>
            <p className="text-white/60 mt-3 text-sm">Is your information correct?</p>
            <div className="mt-6 text-left text-sm bg-rapollo-surface p-5 rounded-xl border border-rapollo-border space-y-2">
              <p><span className="text-white/80">Name:</span> {formData.fullName}</p>
              <p><span className="text-white/80">Email:</span> {formData.email}</p>
              <p><span className="text-white/80">Phone:</span> {formData.phone}</p>
              <p><span className="text-white/80">Qty:</span> {formData.quantity}</p>
              <p><span className="text-white/80">Payment:</span> {formData.paymentMethod}</p>
              {formData.paymentMethod === "GCash" && imageFile && <p className="text-green-400">✔ Receipt uploaded</p>}
            </div>
            <div className="flex gap-3 mt-6">
              <button type="button" onClick={() => setShowConfirm(false)} className="btn-ghost flex-1 py-3.5">Back</button>
              <button type="button" onClick={handleConfirm} className="btn-primary flex-1 py-3.5">Proceed</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default Tickets;
