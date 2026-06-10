import React, { useState, useEffect } from "react";
import { Search, Heart, ShoppingBag, User, X, Trash2, Globe, HeartHandshake, Bell, Sparkles } from "lucide-react";
import { Product, OrderItem } from "../types";

interface NavbarProps {
  products: Product[];
  wishlist: string[];
  toggleWishlist: (id: string) => void;
  cart: { product: Product; quantity: number }[];
  updateCartQty: (id: string, qty: number) => void;
  removeFromCart: (id: string) => void;
   onCheckout: (customer: { name: string; phone: string; email: string; address: string; nearbyPlace: string; postalCode: string; city: string }) => void;
   onAdminToggle: () => void;
   onUserPanelToggle: () => void;
   isAdmin: boolean;
   isUserPanel: boolean;
   hasLoggedIn: boolean;
   onShopClick?: () => void;
   isCartOpen: boolean;
   setIsCartOpen: (open: boolean) => void;
 }
 
 export default function Navbar({
   products,
   wishlist,
   toggleWishlist,
   cart,
   updateCartQty,
   removeFromCart,
   onCheckout,
   onAdminToggle,
   onUserPanelToggle,
   isAdmin,
   isUserPanel,
   hasLoggedIn,
   onShopClick,
   isCartOpen,
   setIsCartOpen
 }: NavbarProps) {
   const [isSearchOpen, setIsSearchOpen] = useState(false);
   const [searchQuery, setSearchQuery] = useState("");
   const [isWishlistOpen, setIsWishlistOpen] = useState(false);
   const [recentQueries, setRecentQueries] = useState<string[]>([]);
 
   // Cart & Checkout Stage Controllers
   const [checkoutStep, setCheckoutStep] = useState<"cart" | "checkout">("cart");
   const [placementNotification, setPlacementNotification] = useState<any | null>(null);

   // Load recent search queries from local storage on mount
   useEffect(() => {
     const stored = localStorage.getItem("recentSearchQueries");
     if (stored) {
       try {
         setRecentQueries(JSON.parse(stored));
       } catch (e) {
         console.error("Error parsing recent search queries", e);
       }
     }
   }, []);

   const saveRecentQuery = (query: string) => {
     const trimmed = query.trim();
     if (!trimmed) return;
     setRecentQueries(prev => {
       const next = [trimmed, ...prev.filter(q => q !== trimmed)].slice(0, 5);
       localStorage.setItem("recentSearchQueries", JSON.stringify(next));
       return next;
     });
   };
 
   // Checkout Form State
   const [customerName, setCustomerName] = useState("");
   const [phone, setPhone] = useState("");
   const [email, setEmail] = useState("");
   const [address, setAddress] = useState("");
   const [nearbyPlace, setNearbyPlace] = useState("");
   const [postalCode, setPostalCode] = useState("");
   const [city, setCity] = useState("");
   const [formError, setFormError] = useState("");
   const [checkoutSuccess, setCheckoutSuccess] = useState(false);

  // Reset checkout step to cart when modal is closed/opened
  useEffect(() => {
    if (!isCartOpen) {
      setCheckoutStep("cart");
    }
  }, [isCartOpen]);

  // Hook up dynamic listener for order placements (Order notifications have to be sent)
  useEffect(() => {
    const handleOrderNotification = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent.detail) {
        setPlacementNotification(customEvent.detail);
        // Play notification tone or trigger a 5s screen banner
        setTimeout(() => {
          setPlacementNotification(null);
        }, 8000);
      }
    };

    window.addEventListener("new-order-placed", handleOrderNotification);
    return () => {
      window.removeEventListener("new-order-placed", handleOrderNotification);
    };
  }, []);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  const filteredProducts = products.filter((p) =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleClearCart = () => {
    cart.forEach(item => removeFromCart(item.product.id));
  };

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName || !phone || !email || !address || !postalCode || !city) {
      setFormError("All fields including shipping City are strictly required.");
      return;
    }
    setFormError("");
    onCheckout({ 
      name: customerName, 
      phone, 
      email, 
      address, 
      nearbyPlace, 
      postalCode, 
      city 
    });
    setCheckoutSuccess(true);
    // Reset form
    setCustomerName("");
    setPhone("");
    setEmail("");
    setAddress("");
    setNearbyPlace("");
    setPostalCode("");
    setCity("");
    setCheckoutStep("cart");
    setTimeout(() => {
      setCheckoutSuccess(false);
      setIsCartOpen(false);
    }, 4500);
  };

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 h-20 bg-[#121214]/95 text-stone-100 backdrop-blur-md border-b border-stone-800 z-50 px-2 sm:px-6 md:px-12 flex items-center justify-between no-print">
      {/* Brand Logo */}
      <div 
        onClick={() => {
          if (onShopClick) onShopClick();
        }}
        className="cursor-pointer flex-shrink-0"
      >
        <span className="font-serif text-2xl sm:text-3xl font-extrabold tracking-[2px] sm:tracking-[6px] text-[#BF9B30]">AWiRA</span>
        <span className="hidden md:block font-sans text-[9px] tracking-[2px] uppercase text-[#BF9B30]/60 mt-[-4px]">
          Science of Beauty
        </span>
      </div>

      {/* Nav Actions */}
      <div className="flex items-center gap-1 sm:gap-2 md:gap-4 lg:gap-6">
        {/* Centralized Status Indicators */}
        <div className="hidden lg:flex items-center gap-2 text-xs text-stone-400">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span className="font-sans text-[10px] tracking-wider uppercase font-medium">AWiRA Digital Platform Active</span>
        </div>

        {/* Dynamic Search Box trigger */}
        <button 
          onClick={() => setIsSearchOpen(!isSearchOpen)}
          className="p-1.5 sm:p-2.5 rounded-full hover:bg-stone-800 transition-colors text-stone-200"
          title="Search Products"
        >
          <Search size={18} className="sm:w-5 sm:h-5" />
        </button>

        {/* Wishlist Icon */}
        <button 
          onClick={() => setIsWishlistOpen(true)}
          className="relative p-1.5 sm:p-2.5 rounded-full hover:bg-stone-800 transition-colors text-stone-200"
          title="My Wishlist"
        >
          <Heart size={18} className="sm:w-5 sm:h-5" />
          {wishlist.length > 0 && (
            <span className="absolute -top-1 -right-1 bg-[#BF9B30] text-[#FAF9F6] text-[9px] font-bold w-4 h-4 sm:w-5 sm:h-5 rounded-full flex items-center justify-center font-mono">
              {wishlist.length}
            </span>
          )}
        </button>

        {/* Shopping Cart Icon */}
        <button 
          onClick={() => setIsCartOpen(true)}
          className="relative p-1.5 sm:p-2.5 rounded-full hover:bg-stone-800 transition-colors text-stone-200"
          title="Shopping Cart"
        >
          <ShoppingBag size={18} className="sm:w-5 sm:h-5" />
          {cartCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-[#BF9B30] text-[#FAF9F6] text-[9px] font-bold w-4 h-4 sm:w-5 sm:h-5 rounded-full flex items-center justify-center font-mono">
              {cartCount}
            </span>
          )}
        </button>

        {/* Dynamic Shop Link */}
        <button 
          onClick={() => {
            if (onShopClick) onShopClick();
          }}
          className="px-2 sm:px-3 py-2 text-[11px] sm:text-xs font-bold uppercase tracking-wider text-stone-300 hover:text-[#BF9B30] transition-colors"
          title="Shop section"
        >
          Shop
        </button>

        {/* Dynamic Unified Access Account Switch */}
        <button 
          onClick={onUserPanelToggle}
          className={`flex items-center gap-1.5 px-2 py-1.5 sm:px-4 sm:py-2 rounded-full border transition-all text-[11px] sm:text-xs font-semibold uppercase tracking-wider ${
            isUserPanel 
              ? "bg-[#BF9B30] border-transparent text-[#FAF9F6]" 
              : "bg-transparent border-[#BF9B30] text-[#BF9B30] hover:bg-[#BF9B30]/10"
          }`}
          title="Go to Account Segment / Tracking / Workspace"
        >
          <User size={14} className="sm:w-3.5 sm:h-3.5" />
          <span className="hidden xs:inline">Account</span>
        </button>
      </div>
    </nav>

    {/* SEARCH OVERLAY SCREEN */}
    {isSearchOpen && (
      <div className="fixed top-20 left-0 right-0 bg-[#121214] border-b border-stone-800 p-6 shadow-lg z-40 animate-fadeIn">
          <div className="max-w-4xl mx-auto flex items-center justify-between gap-4">
            <input 
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  saveRecentQuery(searchQuery);
                }
              }}
              placeholder="Search serums, moisturizers, active ingredients (Vitamin C, Retinol...)..."
              className="w-full bg-stone-900 text-[#FAF9F6] placeholder-stone-500 px-5 py-3 rounded-lg border border-stone-800 focus:outline-none focus:border-[#BF9B30] text-sm"
              autoFocus
            />
            <button 
              onClick={() => {
                setIsSearchOpen(false);
                setSearchQuery("");
              }}
              className="p-3 text-stone-400 hover:bg-stone-800 rounded-full"
            >
              <X size={20} />
            </button>
          </div>

          {/* Recent search queries suggestions */}
          {!searchQuery && recentQueries.length > 0 && (
            <div className="max-w-4xl mx-auto mt-4 text-left border-t border-stone-800 pt-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] uppercase font-bold text-stone-500 tracking-wider">Recent Searches</span>
                <button 
                  onClick={() => {
                    setRecentQueries([]);
                    localStorage.removeItem("recentSearchQueries");
                  }}
                  className="text-[10px] text-stone-500 hover:text-[#BF9B30] uppercase font-bold transition-colors"
                >
                  Clear History
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {recentQueries.map((q, idx) => (
                  <div key={idx} className="flex items-center gap-1.5 bg-stone-900/60 border border-stone-800 rounded-full px-3 py-1.5 text-xs text-stone-300 hover:border-[#BF9B30]/50 transition-colors">
                    <button 
                      onClick={() => setSearchQuery(q)}
                      className="hover:text-stone-100 cursor-pointer"
                    >
                      {q}
                    </button>
                    <button 
                      onClick={() => {
                        const updated = recentQueries.filter(item => item !== q);
                        setRecentQueries(updated);
                        localStorage.setItem("recentSearchQueries", JSON.stringify(updated));
                      }}
                      className="text-stone-500 hover:text-rose-400 p-0.5 rounded-full transition-colors"
                      title="Remove search"
                    >
                      <X size={12} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {searchQuery && (
            <div className="max-w-4xl mx-auto mt-4 max-h-60 overflow-y-auto divide-y divide-stone-800 bg-stone-950 rounded-lg shadow border border-stone-800">
              {filteredProducts.length === 0 ? (
                <div className="p-4 text-center text-xs text-stone-500">No items match your beauty criteria.</div>
              ) : (
                filteredProducts.map((p) => (
                  <div key={p.id} className="p-3 flex items-center justify-between hover:bg-stone-900 transition-colors">
                    <div className="flex items-center gap-3">
                      <span className="text-xl">{p.imageEmoji}</span>
                      <div>
                        <h4 className="text-xs font-bold text-stone-200">{p.name}</h4>
                        <p className="text-[10px] text-stone-400 font-mono">{p.category} | Rs {p.price}</p>
                      </div>
                    </div>
                    <button 
                      onClick={() => {
                        saveRecentQuery(searchQuery);
                        setIsSearchOpen(false);
                        const element = document.getElementById(`product-${p.id}`);
                        if (element) element.scrollIntoView({ behavior: 'smooth', block: 'center' });
                      }}
                      className="text-[10px] font-bold text-[#BF9B30] uppercase hover:underline"
                    >
                      View Product
                    </button>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      )}

      {/* WISHLIST SIDE DRAWER */}
      {isWishlistOpen && (
        <div className="fixed inset-0 bg-[#1C1B19]/40 backdrop-blur-xs z-50 flex justify-end">
          <div className="w-full max-w-md bg-[#FAF9F6] h-full shadow-2xl flex flex-col p-6 animate-slideIn">
            <div className="flex items-center justify-between border-b border-[#ECEBE4] pb-4 mb-4">
              <div className="flex items-center gap-2">
                <Heart className="text-[#BF9B30] fill-[#BF9B30]" size={20} />
                <h3 className="font-serif text-lg font-bold">My Wishlist ({wishlist.length})</h3>
              </div>
              <button 
                onClick={() => setIsWishlistOpen(false)}
                className="p-2 rounded-full hover:bg-[#ECEBE4] text-[#1C1B19]"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-4">
              {wishlist.length === 0 ? (
                <div className="h-48 flex flex-col items-center justify-center text-center">
                  <Heart className="text-[#ECEBE4] mb-3" size={40} />
                  <p className="text-sm font-serif italic text-[#5A5853]">Your wishlist is pristine and empty.</p>
                  <p className="text-[11px] text-[#5A5853] mt-1">Add items to cure hyperpigmentation, dryness, or aging.</p>
                </div>
              ) : (
                wishlist.map((id) => {
                  const product = products.find((p) => p.id === id);
                  if (!product) return null;
                  return (
                    <div key={product.id} className="flex items-center justify-between gap-4 p-3 bg-white border border-[#ECEBE4] rounded-lg">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{product.imageEmoji}</span>
                        <div>
                          <h4 className="text-xs font-bold text-[#1C1B19]">{product.name}</h4>
                          <p className="text-[10px] text-[#BF9B30] font-mono">Rs {product.price}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={() => toggleWishlist(product.id)}
                          className="p-1.5 text-rose-500 hover:bg-[#FAF9F6] rounded"
                          title="Remove from Wishlist"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* SHOPPING CART DRAWER & CHECKOUT FORMS */}
      {isCartOpen && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-xs z-50 flex justify-end">
          <div className="w-full sm:max-w-lg bg-black border-l border-stone-800 h-full shadow-2xl flex flex-col p-4 sm:p-6 overflow-y-auto text-white">
            {/* Header Area */}
            <div className="flex items-center justify-between border-b border-stone-800 pb-3 sm:pb-4 mb-4">
              <div className="flex items-center gap-2">
                <ShoppingBag className="text-yellow-400 sm:w-5.5 sm:h-5.5" size={20} />
                <h3 className="font-serif text-sm sm:text-lg font-bold text-white tracking-wide">
                  Your cosmetics in the bag <span className="text-yellow-400 font-mono">({cartCount})</span>
                </h3>
              </div>
              <button 
                onClick={() => setIsCartOpen(false)}
                className="p-1.5 sm:p-2 rounded-full hover:bg-stone-900 text-stone-400 hover:text-white cursor-pointer transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            {/* Success notification screen inside the drawer */}
            {checkoutSuccess ? (
              <div className="bg-emerald-950/40 border border-[#BF9B30]/35 text-stone-200 p-6 rounded-xl text-center my-auto space-y-4">
                <div className="w-12 h-12 bg-[#BF9B30]/10 text-[#BF9B30] rounded-full flex items-center justify-center mx-auto">
                  <Sparkles size={24} />
                </div>
                <h3 className="font-serif text-xl font-bold text-[#BF9B30]">Order Registered Successfully!</h3>
                <p className="text-xs leading-relaxed text-stone-300">
                  Excellent! The central databases of AWiRA have logged your order securely. We have auto-dispatched the beautiful verification invoice receipt to your email address. You can view, cancel, or track your shipment immediately inside the <strong>Account</strong> section!
                </p>
                <div className="pt-2 text-[11px] font-mono text-stone-500">
                  Centralized Server State Saved
                </div>
              </div>
            ) : cart.length === 0 ? (
              <div className="h-48 flex flex-col items-center justify-center text-center py-8">
                <ShoppingBag className="text-stone-800 mb-2" size={44} />
                <p className="text-sm font-serif italic text-stone-400">Currently no items added to your skincare list.</p>
                <button 
                  onClick={() => setIsCartOpen(false)}
                  className="text-[11px] font-bold text-[#BF9B30] uppercase tracking-widest mt-4 border border-[#BF9B30]/40 px-4 py-2 rounded-full hover:bg-[#BF9B30]/10 cursor-pointer font-sans transition-colors"
                >
                  Browse Clinic Catalog
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                {/* 1. Added products list */}
                <div className="flex justify-between items-center px-1">
                  <span className="text-[10px] text-stone-400 uppercase tracking-wider font-semibold">Skincare Checklist</span>
                  <button 
                    onClick={handleClearCart}
                    className="flex items-center gap-1.5 text-[10.5px] font-bold text-rose-400 hover:text-rose-300 cursor-pointer transition-colors px-2 py-1 rounded hover:bg-rose-500/10"
                  >
                    <Trash2 size={13} />
                    Clear Bag
                  </button>
                </div>

                <div className="space-y-3 pr-1">
                  {cart.map((item) => (
                    <div 
                      key={item.product.id} 
                      className="flex flex-col xs:flex-row xs:items-center justify-between gap-3 p-3 bg-black border border-stone-800 rounded-xl hover:border-stone-750 transition-colors"
                    >
                      <div className="flex items-center gap-2 sm:gap-3">
                        <span className="text-xl sm:text-2xl text-stone-100">{item.product.imageEmoji}</span>
                        <div className="text-left">
                          <h4 className="text-xs font-bold text-white max-w-[140px] truncate">{item.product.name}</h4>
                          <p className="text-[10px] text-yellow-400 font-sans font-bold mt-0.5">
                            Rs {item.product.price} each
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between xs:justify-end gap-3 w-full xs:w-auto mt-2 xs:mt-0 pt-2 xs:pt-0 border-t xs:border-t-0 border-stone-900">
                        {/* Quantity selectors with instant triggers */}
                        <div className="flex items-center border border-stone-750 rounded-lg overflow-hidden bg-stone-950 shadow-inner">
                          <button 
                            onClick={() => updateCartQty(item.product.id, item.quantity - 1)}
                            className="px-2 py-0.5 text-xs font-bold text-stone-400 hover:bg-stone-800 hover:text-stone-105 cursor-pointer select-none"
                          >
                            -
                          </button>
                          <span className="px-2.5 py-0.5 text-xs font-mono font-bold text-[#FAF9F6] bg-stone-900 shadow">
                            {item.quantity}
                          </span>
                          <button 
                            onClick={() => updateCartQty(item.product.id, item.quantity + 1)}
                            className="px-2 py-0.5 text-xs font-bold text-stone-400 hover:bg-stone-800 hover:text-stone-105 cursor-pointer select-none"
                          >
                            +
                          </button>
                        </div>

                        {/* Direct Delete product option */}
                        <button 
                          onClick={() => removeFromCart(item.product.id)}
                          className="flex items-center gap-1 text-[11px] font-semibold text-rose-400 hover:text-rose-300 bg-rose-500/10 hover:bg-rose-500/20 px-2 py-1 sm:py-1.5 rounded-lg transition-all cursor-pointer"
                          title="Delete from cart"
                        >
                          <Trash2 size={12} />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* 2. Grand total at last */}
                <div className="bg-black border border-stone-800 rounded-xl p-4 space-y-2.5">
                  <div className="flex justify-between items-center text-xs text-stone-400 font-sans">
                    <span>Treatments Subtotal:</span>
                    <span className="font-mono font-bold text-yellow-400">Rs {cartTotal}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs text-stone-400 font-sans">
                    <span>Delivery Surcharge:</span>
                    <span className="font-mono font-medium">
                      {cartTotal >= 2000 ? (
                        <span className="text-emerald-400 font-bold uppercase tracking-wider text-[10px]">Free Shipping</span>
                      ) : (
                        <span className="text-yellow-400 font-bold">Rs 200</span>
                      )}
                    </span>
                  </div>
                  {cartTotal < 2000 ? (
                    <p className="text-[10px] text-yellow-400/90 italic text-right font-sans font-medium">
                      Add Rs {2000 - cartTotal} more for FREE delivery!
                    </p>
                  ) : (
                    <p className="text-[10px] text-emerald-400/90 italic text-right font-sans font-medium">
                      ✦ Free delivery unlocked!
                    </p>
                  )}
                  <div className="flex justify-between items-center text-sm font-bold pt-2 border-t border-stone-850 text-stone-100 font-serif font-sans">
                    <span>Grand Total Bill:</span>
                    <span className="text-yellow-400 font-mono text-lg font-extrabold">
                      Rs {cartTotal >= 2000 ? cartTotal : cartTotal + 200}
                    </span>
                  </div>
                </div>

                {/* 3. Secure checkout form */}
                <div className="bg-black p-4 rounded-xl border border-stone-800 text-left space-y-4">
                  <h4 className="font-serif text-sm font-bold text-yellow-400 flex items-center gap-1.5 pb-2 border-b border-stone-800">
                    <HeartHandshake className="text-yellow-400" size={18} />
                    Secure Checkout & Client Delivery
                  </h4>

                  {formError && (
                    <p className="text-[11px] text-rose-400 font-semibold bg-rose-950/20 p-2.5 rounded border border-rose-900/50">
                      {formError}
                    </p>
                  )}

                  <form onSubmit={handleCheckoutSubmit} className="space-y-3.5 text-xs text-stone-200">
                    {/* Name Field */}
                    <div>
                      <label className="block text-[10.5px] font-bold text-stone-300 uppercase mb-1">
                        Name
                      </label>
                      <input 
                        type="text" 
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Name (e.g. Awais Aslam)"
                        className="w-full bg-stone-950 text-stone-100 placeholder-stone-500 text-xs border border-stone-800 rounded-lg p-3 focus:outline-none focus:border-[#BF9B30] focus:ring-1 focus:ring-[#BF9B30]/30"
                        required
                      />
                    </div>

                    {/* Phone Field */}
                    <div>
                      <label className="block text-[10.5px] font-bold text-stone-300 uppercase mb-1">
                        Phone
                      </label>
                      <input 
                        type="tel" 
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="Phone (e.g. 03704613242)"
                        className="w-full bg-stone-950 text-stone-100 placeholder-stone-500 text-xs border border-stone-800 rounded-lg p-3 focus:outline-none focus:border-[#BF9B30] focus:ring-1 focus:ring-[#BF9B30]/30"
                        required
                      />
                    </div>

                    {/* Email Field */}
                    <div>
                      <label className="block text-[10.5px] font-bold text-stone-300 uppercase mb-1 font-sans">
                        Email
                      </label>
                      <input 
                        type="email" 
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Email (e.g. awaisaslam2583@gmail.com)"
                        className="w-full bg-stone-950 text-stone-100 placeholder-stone-500 text-xs border border-stone-800 rounded-lg p-3 focus:outline-none focus:border-[#BF9B30] focus:ring-1 focus:ring-[#BF9B30]/30"
                        required
                      />
                    </div>

                    {/* Address Field */}
                    <div>
                      <label className="block text-[10.5px] font-bold text-stone-300 uppercase mb-1">
                        Permanent Address
                      </label>
                      <textarea 
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="Address (e.g. House 45, Street 2, DHA Phase 6)"
                        rows={2}
                        className="w-full bg-stone-950 text-stone-100 placeholder-stone-500 text-xs border border-stone-800 rounded-lg p-3 focus:outline-none focus:border-[#BF9B30] focus:ring-1 focus:ring-[#BF9B30]/30 resize-none"
                        required
                      />
                    </div>

                    {/* Nearby Landmark Field */}
                    <div>
                      <label className="block text-[10.5px] font-bold text-stone-300 uppercase mb-1">
                        Nearby Place (Landmark alongside Address)
                      </label>
                      <input 
                        type="text" 
                        value={nearbyPlace}
                        onChange={(e) => setNearbyPlace(e.target.value)}
                        placeholder="Nearby landmark (e.g. opposite Al-Fatah, near Signal)"
                        className="w-full bg-stone-950 text-stone-100 placeholder-stone-500 text-xs border border-stone-800 rounded-lg p-3 focus:outline-none focus:border-[#BF9B30] focus:ring-1 focus:ring-[#BF9B30]/30"
                        required
                      />
                    </div>

                    {/* Postal Code & City Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10.5px] font-bold text-stone-300 uppercase mb-1">
                          Postal Code
                        </label>
                        <input 
                          type="text" 
                          value={postalCode}
                          onChange={(e) => setPostalCode(e.target.value)}
                          placeholder="Postal Code (e.g. 54000)"
                          className="w-full bg-stone-950 text-stone-100 placeholder-stone-500 text-xs border border-stone-800 rounded-lg p-3 focus:outline-none focus:border-[#BF9B30] focus:ring-1 focus:ring-[#BF9B30]/30"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-[10.5px] font-bold text-stone-300 uppercase mb-1">
                          City
                        </label>
                        <input 
                          type="text" 
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          placeholder="City (e.g. Lahore)"
                          className="w-full bg-stone-950 text-stone-100 placeholder-stone-500 text-xs border border-stone-800 rounded-lg p-3 focus:outline-none focus:border-[#BF9B30] focus:ring-1 focus:ring-[#BF9B30]/30"
                          required
                        />
                      </div>
                    </div>

                    <button 
                      type="submit"
                      className="w-full bg-yellow-500 hover:bg-yellow-400 text-white font-extrabold py-4 text-xs uppercase tracking-widest rounded-xl transition-all mt-4 cursor-pointer flex items-center justify-center gap-2 shadow-lg hover:shadow-yellow-500/20"
                    >
                      Place Order & Checkout
                    </button>
                  </form>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* FLOATING SYSTEM NOTIFICATION FOR NEWLY PLACED ORDERS */}
      {placementNotification && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 bg-stone-900 border border-[#BF9B30] max-w-md w-11/12 rounded-xl shadow-2xl p-4 z-[9999] flex items-start gap-3 animate-slideDown">
          <div className="p-2 bg-[#BF9B30]/10 rounded-full text-[#BF9B30]">
            <Bell size={20} className="animate-bounce" />
          </div>
          <div className="flex-1 text-left">
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] uppercase tracking-wider font-bold text-[#BF9B30]">Order Notification</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            </div>
            <h5 className="text-xs font-bold text-stone-100 font-serif mt-0.5">Order {placementNotification.orderNumber || "placed"} successfully received!</h5>
            <p className="text-[10.5px] text-stone-400 mt-1">Invoice was successfully compiled and linked to account: {placementNotification.customerName} ({placementNotification.city || "Pakistan"}).</p>
            <div className="flex items-center gap-2 mt-2">
              <button 
                onClick={() => {
                  setPlacementNotification(null);
                  if (onUserPanelToggle) onUserPanelToggle();
                }}
                className="text-[10.5px] font-bold text-[#BF9B30] hover:underline"
              >
                Track in Account Section
              </button>
              <span className="text-stone-600 text-[10px]">•</span>
              <span className="text-[10.5px] text-stone-500 font-mono">Instant Sync</span>
            </div>
          </div>
          <button 
            onClick={() => setPlacementNotification(null)}
            className="text-stone-500 hover:text-stone-300 cursor-pointer"
          >
            <X size={14} />
          </button>
        </div>
      )}
    </>
  );
}
