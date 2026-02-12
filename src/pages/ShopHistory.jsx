import { useEffect, useState } from "react";
import { FaTimes } from "react-icons/fa";
import { db, auth } from "../firebase";
import { collection, query, where, getDocs } from "firebase/firestore";

const ShopHistory = ({ onClose, inline = false }) => {
  const [history, setHistory] = useState([]);

  useEffect(() => {
    const fetchHistory = async () => {
      if (!auth.currentUser) return;
      const userEmail = auth.currentUser.email;
      const q = query(collection(db, "solditems"), where("email", "==", userEmail));
      const querySnapshot = await getDocs(q);
      const transactions = querySnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
      setHistory(transactions);
    };
    fetchHistory();
  }, []);

  const sortedHistory = [...history].sort((a, b) => new Date(b.orderDate) - new Date(a.orderDate));

  const content = (
    <div className={inline ? "h-full flex flex-col" : ""} onClick={inline ? undefined : onClose}>
      <div className={`relative ${inline ? "flex-1 flex flex-col overflow-hidden" : ""}`} onClick={(e) => inline && e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display font-bold text-lg text-white">Recent orders</h2>
          {onClose && (
            <button type="button" className="w-9 h-9 flex items-center justify-center rounded-lg text-white/50 hover:text-white hover:bg-white/10" onClick={onClose} aria-label="Close">
              <FaTimes size={18} />
            </button>
          )}
        </div>
        {sortedHistory.length === 0 ? (
          <p className="text-white/50 text-sm">No order history.</p>
        ) : (
          <div className="overflow-y-auto flex-1 min-h-0 space-y-3 pr-1">
            {sortedHistory.map((order) => {
              let statusLabel = "Completed";
              let statusClass = "bg-green-600/80";
              if (order.status === "Pending") { statusLabel = "Processing"; statusClass = "bg-amber-600/80"; }
              else if (order.status === "Approved") { statusLabel = "En route"; statusClass = "bg-blue-600/80"; }
              else if (order.status === "Declined") { statusLabel = "Cancelled"; statusClass = "bg-red-600/80"; }
              return (
                <div key={order.id} className="border border-rapollo-border rounded-lg p-3 bg-rapollo-elevated">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-white/70 text-xs">{order.orderDate ? order.orderDate.split("T")[0] : "N/A"}</span>
                    <span className={`px-2 py-0.5 text-xs font-medium rounded ${statusClass} text-white`}>{statusLabel}</span>
                  </div>
                  <div className="space-y-1.5">
                    {(order.cartItems || []).map((item, index) => (
                      <div key={`${order.id}-${index}`} className="text-white/80 text-sm flex justify-between">
                        <span className="truncate">{item.name}</span>
                        <span className="text-rapollo-accent font-medium">₱{item.price * (item.quantity || 1)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );

  if (inline) return content;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60" onClick={onClose}>
      <div className="bg-rapollo-elevated border border-rapollo-border rounded-xl p-6 max-w-md w-full max-h-[80vh] overflow-hidden" onClick={(e) => e.stopPropagation()}>
        {content}
      </div>
    </div>
  );
};

export default ShopHistory;
