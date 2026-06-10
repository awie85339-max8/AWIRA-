import { useState, useEffect, FormEvent } from "react";
import { 
  Sparkles, ArrowRight, Heart, ShieldCheck, HelpCircle, Star, MessageSquare, X, 
  ChevronLeft, ChevronRight, ShieldAlert, BadgeCheck, FileLock2, HelpCircle as HelpIcon,
  BookOpen, Eye
} from "lucide-react";
import Navbar from "./components/Navbar";
import AboutUs from "./components/AboutUs";
import IngredientsSection from "./components/IngredientsSection";
import ContactUs from "./components/ContactUs";
import UserPanel from "./components/UserPanel";
import { Product, Order, User, BeforeAfterTransformation, SitemapCategory, Billboard } from "./types";

export default function App() {
  // Central Data States
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [transformations, setTransformations] = useState<BeforeAfterTransformation[]>([]);
  const [sitemaps, setSitemaps] = useState<SitemapCategory[]>([]);
  const [billboards, setBillboards] = useState<Billboard[]>([]);
  const [categories, setCategories] = useState<string[]>(["All", "Serums", "Moisturizers", "Night Serums", "Sunscreen", "Eye Care"]);

  // Local Client Engagement actions
  const [wishlist, setWishlist] = useState<string[]>(() => {
    const stored = localStorage.getItem("awira_wishlist");
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch (e) {
        console.error("Error reading wishlist", e);
      }
    }
    return [];
  });
  const [cart, setCart] = useState<{ product: Product; quantity: number }[]>(() => {
    const stored = localStorage.getItem("awira_cart");
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch (e) {
        console.error("Error reading cart", e);
      }
    }
    return [];
  });
  const [isCartOpen, setIsCartOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem("awira_wishlist", JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    localStorage.setItem("awira_cart", JSON.stringify(cart));
  }, [cart]);
  
  // UI views routing states
  const [isUserPanelOpen, setIsUserPanelOpen] = useState(false);
  const [activeModalProduct, setActiveModalProduct] = useState<Product | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  
  // Interactive Micro Skin Reviews & Media Tabs states
  const [reviewName, setReviewName] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [activeMediaTab, setActiveMediaTab] = useState<"image" | "video">("image");

  useEffect(() => {
    setActiveMediaTab("image");
    setReviewName("");
    setReviewRating(5);
    setReviewComment("");
  }, [activeModalProduct]);

  const handleAddReview = async (e: FormEvent) => {
    e.preventDefault();
    if (!activeModalProduct) return;
    if (!reviewName.trim() || !reviewComment.trim()) {
      triggerToast("Please provide your name and review remarks.");
      return;
    }
    setIsSubmittingReview(true);
    try {
      const res = await fetch(`/api/products/${activeModalProduct.id}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userName: reviewName.trim(),
          rating: Number(reviewRating),
          comment: reviewComment.trim()
        })
      });
      if (res.ok) {
        const data = await res.json();
        setActiveModalProduct(data.product);
        setReviewName("");
        setReviewRating(5);
        setReviewComment("");
        triggerToast("✦ Premium skin formulation review posted successfully!");
        syncServerData();
      } else {
        triggerToast("Failed to verify credentials to post review.");
      }
    } catch (err) {
      console.error(err);
      triggerToast("Connection limit experienced. Please re-submit.");
    } finally {
      setIsSubmittingReview(false);
    }
  };
  
  // Legal Policies overlays
  const [activeLegalModal, setActiveLegalModal] = useState<"terms" | "privacy" | "cookies" | null>(null);

  // Notifications State toast
  const [toastMessage, setToastMessage] = useState("");

  // Populate data on start from Centralized Express Database API on node port 3000
  const syncServerData = async () => {
    try {
      const resP = await fetch("/api/products");
      const dataP = await resP.json();
      setProducts(dataP);

      const resO = await fetch("/api/orders");
      const dataO = await resO.json();
      setOrders(dataO);

      const resU = await fetch("/api/users");
      const dataU = await resU.json();
      setUsers(dataU);

      const resT = await fetch("/api/transformations");
      const dataT = await resT.json();
      setTransformations(dataT);

      const resS = await fetch("/api/sitemap");
      const dataS = await resS.json();
      setSitemaps(dataS);

      const resB = await fetch("/api/billboards");
      const dataB = await resB.json();
      setBillboards(dataB || []);

      const resC = await fetch("/api/categories");
      const dataC = await resC.json();
      if (Array.isArray(dataC)) {
        setCategories(["All", ...dataC]);
      }
    } catch (err) {
      console.error("Central connection index latency. Auto retrieving in memory database.", err);
    }
  };

  useEffect(() => {
    syncServerData();
  }, []);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 4000);
  };

  // Cart operations
  const addToCart = (product: Product) => {
    setCart((prevCart) => {
      const exists = prevCart.find((item) => item.product.id === product.id);
      if (exists) {
        triggerToast(`Increased quantity of ${product.name} in bag.`);
        return prevCart.map((item) =>
          item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      triggerToast(`Added ${product.name} to cosmetic bag.`);
      return [...prevCart, { product, quantity: 1 }];
    });
    setIsCartOpen(true);
  };

  const updateCartQty = (id: string, qty: number) => {
    if (qty <= 0) {
      removeFromCart(id);
      return;
    }
    setCart((prev) =>
      prev.map((item) => (item.product.id === id ? { ...item, quantity: qty } : item))
    );
  };

  const removeFromCart = (id: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== id));
    triggerToast("Item removed from cosmetic bag.");
  };

  // Wishlist operations
  const toggleWishlist = (id: string) => {
    setWishlist((prev) => {
      const exists = prev.includes(id);
      if (exists) {
        triggerToast("Removed from wishlist.");
        return prev.filter((wId) => wId !== id);
      } else {
        triggerToast("Added to wishlist.");
        return [...prev, id];
      }
    });
  };

  // Submit dynamic centralized checkout orders
  const handleCheckout = async (customer: { name: string; phone: string; email: string; address: string; nearbyPlace: string; postalCode: string; city: string }) => {
    const formattedItems = cart.map((item) => ({
      productId: item.product.id,
      productName: item.product.name,
      price: item.product.price,
      quantity: item.quantity
    }));

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: customer.name,
          phone: customer.phone,
          email: customer.email,
          address: customer.address,
          nearbyPlace: customer.nearbyPlace,
          postalCode: customer.postalCode,
          city: customer.city,
          items: formattedItems
        })
      });

      if (res.ok) {
        const orderData = await res.json();
        // Clear local cart
        setCart([]);
        syncServerData();
        triggerToast(`✦ Order ${orderData.orderNumber || "placed"} successfully listed in your Account hub!`);
        
        // Push a custom window-level active order notification so Navbar can render it
        if (typeof window !== "undefined") {
          const evt = new CustomEvent("new-order-placed", { detail: orderData });
          window.dispatchEvent(evt);
        }
      }
    } catch (err) {
      triggerToast("Central post database error. Retrying order storage...");
    }
  };

  // Admin and Staff backend action callbacks
  const handleAddProduct = async (payload: Omit<Product, "id">) => {
    await fetch("/api/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    syncServerData();
    triggerToast("New AWiRA Formulation Added!");
  };

  const handleEditProduct = async (id: string, payload: Omit<Product, "id">) => {
    await fetch(`/api/products/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    syncServerData();
    triggerToast("Formula guidelines modified successfully.");
  };

  const handleDeleteProduct = async (id: string) => {
    await fetch(`/api/products/${id}`, { method: "DELETE" });
    syncServerData();
    triggerToast("Formulation deleted from collection catalog.");
  };

  const handleUpdateOrderStatus = async (id: string, status: 'Pending' | 'Processing' | 'Shipped' | 'Completed' | 'Delivered' | 'Cancelled') => {
    await fetch(`/api/orders/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status })
    });
    syncServerData();
    triggerToast(`Order marked as: ${status}`);
  };

  const handleDeleteOrder = async (id: string) => {
    await fetch(`/api/orders/${id}`, { method: "DELETE" });
    syncServerData();
    triggerToast("Order records purged from server.");
  };

  const handleUpdateOrderDetails = async (id: string, name: string, email: string, phone: string, address: string, postalCode?: string) => {
    await fetch(`/api/orders/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ customerName: name, email, phone, address, postalCode })
    });
    syncServerData();
  };

  const handleCancelOrder = async (id: string) => {
    await fetch(`/api/orders/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "Cancelled" })
    });
    syncServerData();
    triggerToast("Order Cancellation Processed.");
  };

  const handleAddUser = async (username: string, pass: string, type: 'admin' | 'staff' | 'glowing_user') => {
    const res = await fetch("/api/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password: pass, type })
    });
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error || "User addition error.");
    }
    syncServerData();
  };

  const handleDeleteUser = async (id: string) => {
    await fetch(`/api/users/${id}`, { method: "DELETE" });
    syncServerData();
    triggerToast("User account deleted successfully.");
  };

  // Before & After stories callbacks
  const handleAddTransformation = async (beforeImage: string, afterImage: string, notes: string, userName: string) => {
    await fetch("/api/transformations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ beforeImage, afterImage, notes, userName })
    });
    syncServerData();
    triggerToast("Transformation story uploaded successfully.");
  };

  const handleDeleteTransformation = async (id: string) => {
    await fetch(`/api/transformations/${id}`, { method: "DELETE" });
    syncServerData();
    triggerToast("Transformation story removed from timeline.");
  };

  // Sitemap callback
  const handleUpdateSitemap = async (payload: SitemapCategory[]) => {
    await fetch("/api/sitemap", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sitemap: payload })
    });
    syncServerData();
    triggerToast("Footer sitemaps matrices updated dynamically!");
  };

  // Categories management callbacks
  const handleAddCategory = async (name: string) => {
    const res = await fetch("/api/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name })
    });
    if (res.ok) {
      syncServerData();
      triggerToast(`✦ Category "${name}" added to classifications.`);
    } else {
      const data = await res.json();
      triggerToast(data.error || "Problem adding category.");
    }
  };

  const handleEditCategory = async (oldName: string, newName: string) => {
    const res = await fetch("/api/categories", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ oldName, newName })
    });
    if (res.ok) {
      syncServerData();
      triggerToast(`✦ Class renamed to "${newName}" successfully!`);
    } else {
      const data = await res.json();
      triggerToast(data.error || "Problem renaming category.");
    }
  };

  const handleDeleteCategory = async (name: string) => {
    const res = await fetch("/api/categories", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name })
    });
    if (res.ok) {
      syncServerData();
      setSelectedCategory("All");
      triggerToast(`Category "${name}" removed safely.`);
    } else {
      const data = await res.json();
      triggerToast(data.error || "Problem deleting category.");
    }
  };

  const handleAddBillboard = async (title: string, subtitle: string, discountBadge?: string, imageUrl?: string, couponCode?: string) => {
    await fetch("/api/billboards", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, subtitle, discountBadge, imageUrl, couponCode })
    });
    syncServerData();
    triggerToast("✦ Premium billboard published to active display!");
  };

  const handleDeleteBillboard = async (id: string) => {
    await fetch(`/api/billboards/${id}`, { method: "DELETE" });
    syncServerData();
    triggerToast("✦ Billboard banner removed from workspace.");
  };

  const handleScrollToShop = () => {
    setIsUserPanelOpen(false);
    setTimeout(() => {
      const element = document.getElementById("shop-catalog");
      if (element) element.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const handleClosePanelShowShop = () => {
    setIsUserPanelOpen(false);
    setTimeout(() => {
      const element = document.getElementById("shop-catalog");
      if (element) element.scrollIntoView({ behavior: "smooth" });
    }, 150);
  };

  // Filter products by selected categories
  const filteredProducts = selectedCategory === "All" 
    ? products 
    : products.filter(p => p.category === selectedCategory);

  return (
    <div className="min-h-screen bg-[#0C0C0E] text-stone-200 font-sans antialiased selection:bg-[#BF9B30]/30 selection:text-white">
      
      {/* NAVBAR WITH THE UNIFIED DARK LUXURY SCHEME */}
      <Navbar 
        products={products}
        wishlist={wishlist}
        toggleWishlist={toggleWishlist}
        cart={cart}
        updateCartQty={updateCartQty}
        removeFromCart={removeFromCart}
        onCheckout={handleCheckout}
        onAdminToggle={() => {
          setIsUserPanelOpen(!isUserPanelOpen);
        }}
        onUserPanelToggle={() => {
          setIsUserPanelOpen(!isUserPanelOpen);
        }}
        isAdmin={false}
        isUserPanel={isUserPanelOpen}
        hasLoggedIn={false}
        onShopClick={handleClosePanelShowShop}
        isCartOpen={isCartOpen}
        setIsCartOpen={setIsCartOpen}
      />

      {/* Main Container Wrapper */}
      <div className="pt-20">
        
        {/* VIEW ROUTER FOR UNIFIED ACCOUNT WORKSPACE PORTAL */}
        {isUserPanelOpen ? (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 py-12 md:py-16">
            <UserPanel 
              orders={orders}
              products={products}
              users={users}
              transformations={transformations}
              sitemaps={sitemaps}
              categories={categories}
              billboards={billboards}
              onRefreshData={syncServerData}
              onUpdateOrderDetails={handleUpdateOrderDetails}
              onCancelOrder={handleCancelOrder}
              onAddProduct={handleAddProduct}
              onEditProduct={handleEditProduct}
              onDeleteProduct={handleDeleteProduct}
              onUpdateOrderStatus={handleUpdateOrderStatus}
              onDeleteOrder={handleDeleteOrder}
              onAddUser={handleAddUser}
              onDeleteUser={handleDeleteUser}
              onAddTransformation={handleAddTransformation}
              onDeleteTransformation={handleDeleteTransformation}
              onUpdateSitemap={handleUpdateSitemap}
              onAddCategory={handleAddCategory}
              onEditCategory={handleEditCategory}
              onDeleteCategory={handleDeleteCategory}
              onAddBillboard={handleAddBillboard}
              onDeleteBillboard={handleDeleteBillboard}
            />
          </div>
        ) : (
          
          /* RENDER STANDARD BEAUTIFUL HOME SHOWCASE IN MATTE BLACK & GOLD */
          <>
            {/* HERO SECTION - CLINICAL INTENSE DARK ACCENT */}
            <section className="relative overflow-hidden py-24 md:py-36 bg-gradient-to-b from-[#121214] to-[#0C0C0E] border-b border-stone-850 flex items-center justify-between px-6 lg:px-12 no-print">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 w-full max-w-7xl mx-auto items-center">
                
                {/* Text credentials */}
                <div className="lg:col-span-7 space-y-6 text-left">
                  <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#BF9B30]/10 border border-[#BF9B30]/30 text-[#BF9B30] text-[10px] font-bold tracking-widest uppercase">
                    <Sparkles size={11} /> Luxury Dermaceutic Care Series
                  </span>
                  
                  <h1 className="font-serif text-4xl sm:text-5xl md:text-7xl font-extrabold text-stone-100 leading-tight">
                    Science of <span className="text-[#BF9B30] italic">Beauty,</span><br/>
                    Art of <span className="text-[#BF9B30] italic">Confidence</span>
                  </h1>

                  <p className="text-stone-400 max-w-lg text-xs sm:text-sm md:text-base leading-relaxed">
                    Formulated with Nobel-prize molecular active agents. AWiRA provides certified clean, non-toxic, medical-grade skin barrier transformations and stunning dermal luminance.
                  </p>

                  <div className="pt-3 flex flex-wrap gap-4 items-center">
                    <button 
                      onClick={handleScrollToShop}
                      className="inline-flex items-center gap-2 px-8 py-4 bg-[#BF9B30] hover:bg-amber-500 text-stone-950 text-xs font-extrabold uppercase tracking-widest rounded transition-all active:scale-95 cursor-pointer"
                    >
                      Browse Glow Collection <ArrowRight size={15} />
                    </button>
                    
                    <button 
                      onClick={() => {
                        const element = document.getElementById("ingredients");
                        if (element) element.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="px-8 py-3.5 bg-transparent border border-stone-700 text-stone-300 hover:text-[#BF9B30] hover:border-[#BF9B30] text-xs font-bold uppercase tracking-widest rounded transition-colors cursor-pointer"
                    >
                      View Scientific Actives
                    </button>
                  </div>
                </div>

                {/* Interactive Premium Bottle 3D Preview representation */}
                <div className="lg:col-span-5 relative hidden lg:flex items-center justify-center">
                  <div className="relative w-80 h-96 bg-stone-900 border border-[#BF9B30]/30 rounded-3xl shadow-2xl flex flex-col justify-between p-6 items-center">
                    <div className="w-16 h-8 bg-black rounded-lg shadow mt-[-20px] border border-[#BF9B30]/20 flex items-center justify-center text-[9px] text-[#BF9B30] font-extrabold uppercase tracking-widest">
                      AWiRA
                    </div>
                    
                    <div className="text-center space-y-2 flex-1 flex flex-col justify-center items-center">
                      <span className="text-7xl drop-shadow filter saturate-100 animate-bounce duration-1000">🧴</span>
                      <h3 className="font-serif text-lg font-bold text-stone-100">AWiRA Skin Brightener</h3>
                      <p className="text-[10px] uppercase font-bold text-[#BF9B30] tracking-widest font-mono">20% Pure L-Ascorbic Acid</p>
                    </div>

                    <div className="w-full text-center border-t border-stone-800 pt-3 text-[9px] font-semibold text-stone-500 tracking-wider uppercase font-mono">
                      Certified Pure Formula · Rs 3,500
                    </div>
                  </div>

                  {/* Aesthetic accent backgrounds */}
                  <div className="absolute -z-10 w-96 h-96 rounded-full bg-amber-500/5 blur-3xl"></div>
                </div>

              </div>
            </section>

            {/* TRUSTED STATUS INDICATORS */}
            <section className="bg-[#0C0C0E] py-14 border-b border-stone-850 no-print font-sans">
              <div className="max-w-7xl mx-auto px-6 lg:px-12 grid grid-cols-1 sm:grid-cols-3 gap-6 text-center">
                <div className="space-y-1">
                  <p className="font-serif text-3xl font-extrabold text-[#BF9B30] font-mono">98.4%</p>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-stone-500">Dermatologist Approved</p>
                </div>
                <div className="space-y-1">
                  <p className="font-serif text-3xl font-extrabold text-[#BF9B30] font-mono">100%</p>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-stone-500">Safe Active Molecules</p>
                </div>
                <div className="space-y-1">
                  <p className="font-serif text-3xl font-extrabold text-[#BF9B30] font-mono">EST.</p>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-stone-500">2026 Innovation Hubs</p>
                </div>
              </div>
            </section>

            {/* PRODUCT CATALOG COLLECTION LIST */}
            <section id="shop-catalog" className="py-24 bg-[#0F0F11] no-print">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 space-y-12">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 text-left">
                  <div className="space-y-2">
                    <span className="text-[11px] font-bold text-[#BF9B30] tracking-[4px] uppercase block">
                      ✦ Pure Cosmetics Catalogue ✦
                    </span>
                    <h2 className="font-serif text-3xl md:text-5xl font-extrabold text-stone-100">
                      Clinically Curated <span className="italic text-[#BF9B30]">Solutions</span>
                    </h2>
                    <p className="text-stone-400 text-xs md:text-sm">
                      Dermatological formulas target hyperpigmentation, collagen reduction, cellular fine-lines, and hydration loss.
                    </p>
                  </div>

                  {/* Horizontal Category pills selectors */}
                  <div className="flex flex-wrap gap-2">
                    {categories.map((cat) => (
                      <button
                        key={cat}
                        onClick={() => setSelectedCategory(cat)}
                        className={`px-4 py-1.5 rounded-full text-[10.5px] font-bold border tracking-wider transition-all uppercase cursor-pointer ${
                          selectedCategory === cat
                            ? "bg-[#BF9B30] border-transparent text-stone-950 font-extrabold"
                             : "bg-stone-900 border-stone-800 text-stone-400 hover:border-[#BF9B30]/55 hover:text-stone-200"
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                {/* SALES & CLEARANCE BILLBOARD POSTERS BANNER */}
                <div className="pt-2 no-print">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Render existing billboards */}
                    {billboards.length > 0 ? (
                      billboards.map((b) => (
                        <div 
                          key={b.id} 
                          className="relative overflow-hidden bg-gradient-to-br from-[#121214] to-[#1c1a17] border border-[#BF9B30]/25 rounded-2xl p-6 min-h-[170px] flex flex-col justify-between shadow-lg text-left"
                        >
                          {/* Design accents */}
                          <div className="absolute right-0 bottom-0 opacity-10 pointer-events-none translate-x-4 translate-y-4">
                            <span className="text-9xl font-extrabold font-serif text-[#BF9B30] select-none">%</span>
                          </div>

                          <div className="space-y-2 relative z-10">
                            {b.discountBadge && (
                              <span className="inline-block bg-[#BF9B30] text-stone-950 text-[9px] font-bold uppercase px-2.5 py-0.5 rounded-full tracking-wider font-mono">
                                {b.discountBadge}
                              </span>
                            )}
                            <h3 className="font-serif text-lg md:text-xl font-bold text-stone-100 leading-tight">
                              {b.title}
                            </h3>
                            <p className="text-xs text-stone-300 max-w-sm leading-relaxed">
                              {b.subtitle}
                            </p>
                          </div>

                          <div className="flex items-center justify-between mt-4 border-t border-stone-850/80 pt-3 relative z-10">
                            {b.couponCode ? (
                              <div className="flex items-center gap-1.5">
                                <span className="text-[10px] text-stone-400 uppercase tracking-wider font-semibold">Coupon:</span>
                                <span className="font-mono text-xs font-bold text-[#BF9B30] bg-[#BF9B30]/10 px-2.5 py-1 rounded border border-[#BF9B30]/20 tracking-wider select-all">
                                  {b.couponCode}
                                </span>
                              </div>
                            ) : (
                              <span className="text-[9.5px] text-stone-500 font-semibold uppercase tracking-wider">Promotion Active</span>
                            )}
                            
                            {b.imageUrl && b.imageUrl.length > 5 && (
                              <div className="flex items-center gap-2">
                                <img 
                                  src={b.imageUrl} 
                                  alt={b.title} 
                                  className="w-16 h-11 object-cover rounded border border-stone-800"
                                  referrerPolicy="no-referrer"
                                  onError={(e) => {
                                    // Hide on source failure
                                    (e.target as HTMLElement).style.display = 'none';
                                  }}
                                />
                              </div>
                            )}
                          </div>
                        </div>
                      ))
                    ) : (
                      // Exquisite default billboard if none uploaded yet
                      <div className="relative overflow-hidden bg-gradient-to-br from-[#121214] to-stone-900 border border-[#BF9B30]/25 rounded-2xl p-6 min-h-[170px] flex flex-col justify-between shadow-lg md:col-span-2 text-left">
                        <div className="space-y-1">
                          <span className="inline-block bg-[#BF9B30]/20 text-[#BF9B30] text-[9.5px] font-black uppercase px-2.5 py-0.5 rounded-full tracking-widest border border-[#BF9B30]/30 font-sans">
                            Inaugural Promotion
                          </span>
                          <h3 className="font-serif text-xl md:text-2xl font-bold text-stone-100 tracking-wide mt-2">
                            Welcome on board to the Science of Glow
                          </h3>
                          <p className="text-xs text-stone-400 max-w-xl leading-relaxed mt-1">
                            Save an introductory <span className="text-[#BF9B30] font-semibold">15% on All Active Formulas</span>. Enter the official promotion code below inside our checkout form or ask support.
                          </p>
                        </div>
                        <div className="flex items-center gap-2 mt-4 pt-3 border-t border-stone-850">
                          <span className="text-[10px] text-stone-400 uppercase tracking-widest font-semibold">Intro Promo Code:</span>
                          <span className="font-mono text-xs font-extrabold text-[#BF9B30] bg-[#BF9B30]/10 px-2.5 py-1 rounded border border-[#BF9B30]/20 tracking-wider">
                            AWIRA15
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Dynamic Product Catalog Grid - Touch Optimize */}
                {filteredProducts.length === 0 ? (
                  <div className="py-24 text-center italic text-stone-500 text-base font-serif">
                    Currently no clinical products available under this category.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
                    {filteredProducts.map((p) => {
                      const isFavorite = wishlist.includes(p.id);
                      return (
                        <div 
                          key={p.id}
                          id={`product-${p.id}`}
                          className="group relative bg-[#131315] border border-stone-850 rounded-2xl p-5 flex flex-col justify-between transition-all duration-350 ease-out hover:scale-[1.03] hover:border-[#BF9B30] hover:shadow-2xl hover:shadow-[#BF9B30]/5"
                        >
                          {/* Heart wishlist top trigger */}
                          <button 
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleWishlist(p.id);
                            }}
                            className="absolute top-4 right-4 p-2.5 bg-stone-900 rounded-full border border-stone-800 hover:bg-stone-800 transition-colors z-10 shadow-sm text-stone-400 hover:text-rose-500 cursor-pointer"
                          >
                            <Heart size={15} className={isFavorite ? "text-rose-500 fill-rose-500" : ""} />
                          </button>

                          {/* Graphical cosmetic container assets area */}
                          <div 
                            onClick={() => setActiveModalProduct(p)}
                            className="h-48 flex items-center justify-center bg-stone-950 rounded-xl border border-stone-850 p-2 relative overflow-hidden cursor-pointer"
                          >
                            {p.imageUrl ? (
                              <img src={p.imageUrl} className="w-full h-full object-cover rounded-lg group-hover:scale-105 transition-transform duration-500" alt={p.name} />
                            ) : (
                              <span className="text-6xl drop-shadow-md group-hover:scale-110 transition-transform duration-500">
                                {p.imageEmoji}
                              </span>
                            )}
                            
                            <span className="absolute bottom-3 left-3 bg-[#BF9B30]/15 text-[#BF9B30] border border-[#BF9B30]/20 text-[8px] tracking-wider uppercase px-2 py-0.5 rounded font-bold font-mono">
                              Verified Glow
                            </span>
                          </div>

                          {/* Credentials */}
                          <div className="pt-4 text-left space-y-1">
                            <span className="text-[9px] font-bold text-[#BF9B30] uppercase tracking-wider block font-mono">
                              {p.category}
                            </span>
                            
                            <h3 
                              onClick={() => setActiveModalProduct(p)}
                              className="font-serif text-sm font-extrabold text-stone-100 hover:text-[#BF9B30] transition-colors cursor-pointer line-clamp-1"
                            >
                              {p.name}
                            </h3>
                            
                            <p className="text-[11px] text-stone-400 line-clamp-2 leading-relaxed h-8">
                              {p.description}
                            </p>
                          </div>

                          {/* Price and Cart checkout shortcuts */}
                          <div className="pt-4 border-t border-stone-850 mt-4 flex items-center justify-between">
                            <div>
                              <span className="font-mono text-sm font-bold text-[#BF9B30] block">Rs {p.price}</span>
                              {p.oldPrice && (
                                <span className="font-mono text-[10.5px] text-stone-500 line-through">Rs {p.oldPrice}</span>
                              )}
                            </div>

                            <button
                              onClick={() => addToCart(p)}
                              className="px-4 py-2.5 bg-stone-900 border border-stone-800 hover:bg-[#BF9B30] hover:text-stone-950 text-[#FAF9F6] text-[10px] uppercase tracking-widest font-extrabold rounded transition-colors cursor-pointer"
                            >
                              Add To Bag
                            </button>
                          </div>

                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </section>

            {/* DYNAMIC SCENE DETAILED PRODUCT OVERVIEW MODAL BACKGROUND */}
            {activeModalProduct && (
              <div className="fixed inset-0 bg-stone-950/80 backdrop-blur-xs z-50 flex items-center justify-center p-4">
                <div className="bg-[#121214] border border-stone-800 w-full max-w-2xl rounded-2xl shadow-2xl p-6 md:p-8 text-left max-h-[90vh] overflow-y-auto font-sans">
                  
                  {/* Closer triggers */}
                  <div className="flex justify-between items-start border-b border-stone-800 pb-4 mb-5">
                    <div>
                      <span className="text-[10px] font-bold text-[#BF9B30] uppercase tracking-wider font-mono">
                        {activeModalProduct.category}
                      </span>
                      <h3 className="font-serif text-2xl font-bold mt-0.5 text-stone-100 animate-fadeIn">
                        {activeModalProduct.name}
                      </h3>
                    </div>
                    <button 
                      onClick={() => setActiveModalProduct(null)}
                      className="p-1.5 rounded-full bg-stone-900 text-stone-400 hover:text-stone-200"
                    >
                      <X size={16} />
                    </button>
                  </div>

                  {/* Body columns */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-6 border-b border-stone-800 text-xs text-stone-300">
                    <div className="flex flex-col space-y-2">
                      <div className="bg-stone-950 rounded-xl flex flex-col justify-center items-center border border-stone-850 h-56 max-h-56 overflow-hidden relative">
                        {activeMediaTab === "image" ? (
                          activeModalProduct.imageUrl ? (
                            <img src={activeModalProduct.imageUrl} className="w-full h-full object-cover rounded-lg" alt={activeModalProduct.name} />
                          ) : (
                            <span className="text-8 fraction text-6xl filter drop-shadow-md">{activeModalProduct.imageEmoji}</span>
                          )
                        ) : (
                          activeModalProduct.videoUrl ? (
                            <iframe 
                              src={activeModalProduct.videoUrl.includes("youtube.com") || activeModalProduct.videoUrl.includes("youtu.be")
                                ? activeModalProduct.videoUrl.replace("watch?v=", "embed/")
                                : activeModalProduct.videoUrl
                              }
                              className="w-full h-full rounded-lg bg-stone-950"
                              title="Skin Care Reel"
                              referrerPolicy="no-referrer"
                              allowFullScreen
                            />
                          ) : (
                            <div className="text-stone-500 text-[10px] font-sans">No Video Asset Installed</div>
                          )
                        )}
                      </div>

                      {activeModalProduct.videoUrl && (
                        <div className="flex gap-2">
                          <button 
                            type="button" 
                            onClick={() => setActiveMediaTab("image")}
                            className={`flex-1 text-[9px] tracking-wider font-bold py-1.5 uppercase rounded border transition-all ${
                              activeMediaTab === "image" 
                                ? "bg-stone-800 text-[#BF9B30] border-[#BF9B30]" 
                                : "bg-stone-950 text-stone-400 border-stone-850 hover:text-stone-300"
                            }`}
                          >
                            📷 Product Image
                          </button>
                          <button 
                            type="button" 
                            onClick={() => setActiveMediaTab("video")}
                            className={`flex-1 text-[9px] tracking-wider font-bold py-1.5 uppercase rounded border transition-all ${
                              activeMediaTab === "video" 
                                ? "bg-stone-800 text-[#BF9B30] border-[#BF9B30]" 
                                : "bg-stone-950 text-stone-400 border-stone-850 hover:text-stone-300"
                            }`}
                          >
                            🎥 Play Guide Video
                          </button>
                        </div>
                      )}
                    </div>

                    <div className="space-y-4">
                      <div>
                        <p className="text-[10px] font-bold uppercase text-stone-500 tracking-wider">Product Description</p>
                        <p className="text-xs text-stone-300 leading-relaxed mt-1">{activeModalProduct.description}</p>
                      </div>

                      <div>
                        <p className="text-[10px] font-bold uppercase text-stone-500 tracking-wider">Clinical Actives List</p>
                        <div className="flex flex-wrap gap-1.5 mt-1.5">
                          {activeModalProduct.ingredients?.map((ing, idx) => (
                            <span key={idx} className="bg-stone-900 border border-stone-800 text-stone-100 text-[10px] font-semibold tracking-wide px-2.5 py-1 rounded">
                              {ing}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div>
                        <span className="text-xs font-mono font-bold text-stone-400 block font-sans uppercase">Standard Price:</span>
                        <div className="flex gap-2 items-end mt-0.5">
                          <span className="text-[#BF9B30] text-xl font-bold font-mono">Rs {activeModalProduct.price}</span>
                          {activeModalProduct.oldPrice && (
                            <span className="text-stone-500 line-through text-xs font-mono">Rs {activeModalProduct.oldPrice}</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Interactive checkout trigger inside preview */}
                  <div className="pt-4 flex gap-3 justify-end text-xs pb-4 border-b border-stone-850">
                    <button 
                      onClick={() => {
                        toggleWishlist(activeModalProduct.id);
                      }}
                      className="px-5 py-2.5 border border-stone-800 text-stone-300 hover:text-rose-500 rounded font-bold uppercase cursor-pointer"
                    >
                      {wishlist.includes(activeModalProduct.id) ? "Favorited" : "Add wishlist"}
                    </button>
                    <button 
                      onClick={() => {
                        addToCart(activeModalProduct);
                        setActiveModalProduct(null);
                      }}
                      className="px-6 py-2.5 bg-[#BF9B30] hover:bg-amber-500 text-stone-950 rounded font-extrabold uppercase tracking-widest cursor-pointer"
                    >
                      Add To Bag
                    </button>
                  </div>

                  {/* REALTIME CLINICAL RATINGS & REVIEWS LIST OVERVIEW */}
                  <div className="pt-6 mt-4">
                    <h4 className="font-serif text-lg font-bold text-stone-100 flex items-center gap-2 mb-4">
                      <MessageSquare size={16} className="text-[#BF9B30]" />
                      Patron Glow Reviews ({activeModalProduct.reviewsCount || activeModalProduct.reviews?.length || 0})
                    </h4>

                    {/* Submit a star review comment form */}
                    <div className="bg-stone-900/30 border border-stone-850 p-4 rounded-xl mb-6">
                      <p className="text-[10px] font-bold text-[#BF9B30] uppercase tracking-wider mb-2 font-mono">✦ Submit Your Skincare Testimonial</p>
                      <form onSubmit={handleAddReview} className="space-y-3 font-sans">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[9px] uppercase tracking-wider font-bold text-stone-400 mb-1">Your Name</label>
                            <input 
                              type="text"
                              value={reviewName}
                              onChange={(e) => setReviewName(e.target.value)}
                              placeholder="e.g. Maria Khan"
                              className="w-full bg-stone-950 border border-stone-800 rounded px-2.5 py-1.5 text-xs text-stone-200 focus:outline-none focus:border-[#BF9B30]"
                              required
                            />
                          </div>
                          <div>
                            <label className="block text-[9px] uppercase tracking-wider font-bold text-stone-400 mb-1">Star Regimen Rating</label>
                            <div className="flex gap-1.5 mt-1">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                  key={star}
                                  type="button"
                                  onClick={() => setReviewRating(star)}
                                  className="p-0.5 hover:scale-110 transition-transform cursor-pointer"
                                >
                                  <Star 
                                    size={15} 
                                    className={`${star <= reviewRating ? "fill-[#BF9B30] text-[#BF9B30]" : "text-stone-600"}`} 
                                  />
                                </button>
                              ))}
                              <span className="text-[10px] font-mono text-stone-400 ml-1.5">({reviewRating}/5 Stars)</span>
                            </div>
                          </div>
                        </div>

                        <div>
                          <label className="block text-[9px] uppercase tracking-wider font-bold text-stone-400 mb-1">Review Comments</label>
                          <textarea 
                            value={reviewComment}
                            onChange={(e) => setReviewComment(e.target.value)}
                            placeholder="Share your transition experience, scent, texture, and results..."
                            rows={2}
                            className="w-full bg-stone-950 border border-stone-800 rounded px-2.5 py-1.5 text-xs text-stone-200 focus:outline-none focus:border-[#BF9B30] resize-none"
                            required
                          />
                        </div>

                        <div className="flex justify-end pt-1">
                          <button
                            type="submit"
                            disabled={isSubmittingReview}
                            className="bg-[#BF9B30] hover:bg-amber-500 text-stone-950 font-bold px-4 py-2 rounded text-[10px] uppercase tracking-wider cursor-pointer font-sans disabled:opacity-50"
                          >
                            {isSubmittingReview ? "Uploading Regimen..." : "Lodge Verified Review"}
                          </button>
                        </div>
                      </form>
                    </div>

                    {/* Reviews Feed list */}
                    <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                      {!activeModalProduct.reviews || activeModalProduct.reviews.length === 0 ? (
                        <div className="text-center py-6 text-stone-500 font-sans border border-dashed border-stone-850 rounded-xl bg-stone-900/10">
                          <p className="text-xs">No active regimen ratings written yet. Be the first to verify your formulation transition!</p>
                        </div>
                      ) : (
                        activeModalProduct.reviews.map((rev) => (
                          <div key={rev.id || Math.random().toString()} className="border-b border-stone-850 pb-3 last:border-0 font-sans">
                            <div className="flex justify-between items-start">
                              <div>
                                <div className="flex items-center gap-1.5">
                                  <span className="font-bold text-xs text-stone-200">{rev.userName}</span>
                                  <span className="text-[8px] bg-[#BF9B30]/10 text-[#BF9B30] px-1.5 py-0.2 rounded font-semibold border border-[#BF9B30]/30 flex items-center gap-0.5">
                                    ✓ Verified Glow
                                  </span>
                                </div>
                                <div className="flex text-[#BF9B30] mt-0.5">
                                  {Array.from({ length: 5 }).map((_, i) => (
                                    <Star 
                                      key={i} 
                                      size={10} 
                                      className={`${i < rev.rating ? "fill-[#BF9B30]" : "text-stone-700"}`} 
                                    />
                                  ))}
                                </div>
                              </div>
                              <span className="text-[10px] font-mono text-stone-500">{rev.date || "2026-06-06"}</span>
                            </div>
                            <p className="text-xs text-stone-300 mt-1 pl-0.5 leading-relaxed">
                              "{rev.comment}"
                            </p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                </div>
              </div>
            )}

            {/* INGREDIENTS ADADVANTAGES INTERACTIVE CLINICAL SHIELD */}
            <IngredientsSection />

            {/* BEFORE & AFTER CLINICAL TRANSFORMATIONS TIMELINE GALLERY */}
            {transformations.length > 0 && (
              <section className="py-24 bg-[#0a0a0c] border-t border-stone-850 text-stone-200 no-print">
                <div className="max-w-7xl mx-auto px-6 lg:px-12 space-y-12">
                  <div className="text-center space-y-3">
                    <span className="text-[11px] font-bold text-[#BF9B30] tracking-[4px] uppercase block">
                      ✦ Visible Clinical Transformations ✦
                    </span>
                    <h2 className="font-serif text-3xl md:text-5xl font-extrabold text-stone-150">
                      Before / After <span className="italic text-[#BF9B30]">Skin Milestones</span>
                    </h2>
                    <p className="text-xs md:text-sm text-stone-400 max-w-xl mx-auto">
                      Real results from verify patrons after active skincare regimens. Formulated under pure clinical guidelines to reconstruct skin barrier health.
                    </p>
                  </div>

                  {/* Beautiful Side-by-Side Horizontal Slider */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
                    {transformations.map((trans) => (
                      <div key={trans.id} className="bg-stone-950 border border-stone-850 p-5 rounded-2xl space-y-4">
                        <div className="grid grid-cols-2 gap-3.5">
                          {/* Before card */}
                          <div className="space-y-1.5 text-center">
                            <span className="text-[9px] uppercase tracking-widest bg-rose-950/30 text-rose-400 py-0.5 px-2 rounded border border-rose-900 font-extrabold block">Before regimen</span>
                            <div className="h-44 rounded-xl overflow-hidden border border-stone-850 bg-stone-900">
                              <img src={trans.beforeImage} className="w-full h-full object-cover filter saturate-75" alt="Skin before therapy" />
                            </div>
                          </div>
                          {/* After card */}
                          <div className="space-y-1.5 text-center">
                            <span className="text-[9px] uppercase tracking-widest bg-emerald-950/30 text-emerald-400 py-0.5 px-2 rounded border border-emerald-900 font-extrabold block">After 21 Days</span>
                            <div className="h-44 rounded-xl overflow-hidden border border-[#BF9B30]/30 bg-stone-900">
                              <img src={trans.afterImage} className="w-full h-full object-cover" alt="Skin after therapy" />
                            </div>
                          </div>
                        </div>

                        <div className="text-left py-2 font-sans space-y-1">
                          <p className="text-xs text-[#BF9B30] font-mono block">Patient Patron profile: {trans.userName}</p>
                          <p className="text-xs md:text-sm text-stone-300 leading-relaxed font-serif italic">"{trans.notes}"</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            )}

            {/* HIGH END ABOUT US */}
            <AboutUs />

            {/* CUSTOMER REVIEW SECTION */}
            <section className="py-24 bg-[#0a0a0c] border-b border-stone-850 no-print">
              <div className="max-w-7xl mx-auto px-6 lg:px-12">
                <div className="text-center space-y-2 mb-12">
                  <span className="text-[11px] font-bold text-[#BF9B30] tracking-[4px] uppercase block">
                    ✦ Client Testimonials ✦
                  </span>
                  <h2 className="font-serif text-3xl md:text-5xl font-extrabold text-stone-100">
                    Vouched Glow <span className="italic text-[#BF9B30]">Reviews</span>
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
                  <div className="p-6 bg-stone-950 border border-stone-850 rounded-2xl relative space-y-4">
                    <div className="flex text-amber-400">
                      <Star size={14} className="fill-amber-400" />
                      <Star size={14} className="fill-amber-400" />
                      <Star size={14} className="fill-amber-400" />
                      <Star size={14} className="fill-amber-400" />
                      <Star size={14} className="fill-amber-400" />
                    </div>
                    <p className="text-xs text-stone-300 leading-relaxed font-sans italic">
                      "My dark hyperpigmentation patches faded in exactly three weeks. AWiRA Vitamin C has a premium consistency without standard cosmetic tackiness. Strongly recommended!"
                    </p>
                    <div>
                      <h4 className="text-xs font-bold text-stone-100 uppercase tracking-wide">Dr. Kamran Malik</h4>
                      <p className="text-[9px] text-stone-500 uppercase">Karachi, Pakistan</p>
                    </div>
                  </div>

                  <div className="p-6 bg-stone-950 border border-stone-850 rounded-2xl relative space-y-4">
                    <div className="flex text-amber-400">
                      <Star size={14} className="fill-amber-400" />
                      <Star size={14} className="fill-amber-400" />
                      <Star size={14} className="fill-amber-400" />
                      <Star size={14} className="fill-amber-400" />
                      <Star size={14} className="fill-amber-400" />
                    </div>
                    <p className="text-xs text-stone-300 leading-relaxed font-sans italic">
                      "I had micro-roughness around my cheekbones. The Niacinamide formula shrunk cellular pore clusters significantly. Incredible international packaging!"
                    </p>
                    <div>
                      <h4 className="text-xs font-bold text-stone-100 uppercase tracking-wide">Sara Ahmed</h4>
                      <p className="text-[9px] text-stone-500 uppercase">Lahore, Pakistan</p>
                    </div>
                  </div>

                  <div className="p-6 bg-stone-950 border border-stone-850 rounded-2xl relative space-y-4">
                    <div className="flex text-amber-400">
                      <Star size={14} className="fill-amber-400" />
                      <Star size={14} className="fill-amber-400" />
                      <Star size={14} className="fill-amber-400" />
                      <Star size={14} className="fill-amber-400" />
                      <Star size={14} className="fill-amber-400" />
                    </div>
                    <p className="text-xs text-stone-300 leading-relaxed font-sans italic">
                      "My dry winter skin felt continuous structural hydration with the Hyaluronic Surge. Plumpness levels remained exceptionally high all day. Extremely satisfied."
                    </p>
                    <div>
                      <h4 className="text-xs font-bold text-stone-100 uppercase tracking-wide">Fatima Nadeem</h4>
                      <p className="text-[9px] text-stone-500 uppercase">Islamabad, Pakistan</p>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* ACTIVE CONTACT US SECTION */}
            <ContactUs />
          </>
        )}

      </div>

      {/* FLOATING WHATSAPP ADVISORY HOTLINE ICON - BRITTLY BREATHING */}
      <a 
        href="https://wa.me/923704613242?text=Hello%20AWiRA%20Cosmetics!%20I%20would%20like%20to%20consult%20with%20pharmacist."
        target="_blank"
        rel="noreferrer"
        className="fixed bottom-6 left-6 z-50 bg-[#25D366] text-white p-3.5 rounded-full shadow-2xl hover:bg-[#1EBE5A] hover:scale-105 transition-all animate-bounce flex items-center justify-center no-print border-2 border-stone-900"
        title="WhatsApp Assistant hotline (03704613242)"
      >
        <MessageSquare size={22} />
        <span className="hidden sm:inline-block ml-2 text-[10px] font-extrabold uppercase tracking-wide pr-1">Advisory</span>
      </a>

      {/* FIXED DYNAMIC ALERTS TOAST */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 bg-stone-900 border border-[#BF9B30]/45 text-[#FAF9F6] hover:border-[#BF9B30] text-xs font-bold uppercase tracking-wider px-5 py-3.5 rounded-lg shadow-xl flex items-center gap-2.5 z-55 max-w-sm animate-slideIn no-print">
          <span className="w-2 h-2 rounded-full bg-[#BF9B30] animate-ping"></span>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* FOOTER - INTEGRATING DYNAMIC EDITABLE SITEMAP */}
      <footer className="bg-stone-950 text-stone-200 py-16 border-t border-stone-900 no-print">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 grid grid-cols-1 md:grid-cols-12 gap-10 items-start text-left">
          
          <div className="md:col-span-4 space-y-4">
            <span className="font-serif text-3xl font-extrabold tracking-[6px] text-[#BF9B30]">AWiRA</span>
            <p className="text-xs text-stone-400 leading-relaxed font-sans">
              Premium medical-grade cosmetic actives formulated under continuous dermaceutic clinical trial standards. Certified clean, cruelty-free, optimized skin therapy.
            </p>
            <p className="text-[10px] text-stone-500 font-sans font-semibold">
              Platform designed & launched on: 6 June 2026.
            </p>
          </div>

          {/* DYNAMIC SITEMAP COLUMNS */}
          {sitemaps && sitemaps.length > 0 ? (
            <div className="md:col-span-5 grid grid-cols-2 gap-8">
              {sitemaps.slice(0, 2).map((cat, idx) => (
                <div key={idx} className="space-y-3.5">
                  <h4 className="text-xs uppercase font-extrabold tracking-widest text-[#BF9B30]">{cat.title}</h4>
                  <ul className="text-xs text-stone-400 space-y-2 font-sans">
                    {cat.links?.map((lnk, i) => (
                      <li key={i}>
                        <a 
                          href={lnk.url} 
                          onClick={(e) => {
                            if (lnk.url === "#terms") { e.preventDefault(); setActiveLegalModal("terms"); }
                            else if (lnk.url === "#privacy") { e.preventDefault(); setActiveLegalModal("privacy"); }
                            else if (lnk.url === "#cookies") { e.preventDefault(); setActiveLegalModal("cookies"); }
                            else if (lnk.url.startsWith("#")) {
                              e.preventDefault();
                              const target = document.getElementById(lnk.url.slice(1));
                              if (target) target.scrollIntoView({ behavior: 'smooth' });
                            }
                          }}
                          className="hover:text-[#BF9B30] transition-colors"
                        >
                          {lnk.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          ) : (
            <div className="md:col-span-5 space-y-3">
              <h4 className="text-xs uppercase font-bold tracking-widest text-[#BF9B30]">Loading sitemaps...</h4>
            </div>
          )}

          <div className="md:col-span-3 space-y-3.5">
            <h4 className="text-xs uppercase font-extrabold tracking-widest text-[#BF9B30]">Legal Agreement files</h4>
            <ul className="text-xs text-stone-400 space-y-2 font-sans">
              <li>
                <button onClick={() => setActiveLegalModal("terms")} className="p-0 border-none bg-transparent hover:text-[#BF9B30] cursor-pointer">
                  Terms of Use agreement
                </button>
              </li>
              <li>
                <button onClick={() => setActiveLegalModal("privacy")} className="p-0 border-none bg-transparent hover:text-[#BF9B30] cursor-pointer">
                  Privacy Policy guard
                </button>
              </li>
              <li>
                <button onClick={() => setActiveLegalModal("cookies")} className="p-0 border-none bg-transparent hover:text-[#BF9B30] cursor-pointer">
                  Cookie Declaration laws
                </button>
              </li>
            </ul>
          </div>

        </div>
        
        <div className="max-w-7xl mx-auto px-6 lg:px-12 border-t border-stone-900 pt-8 mt-12 flex flex-col sm:flex-row justify-between text-[11px] text-stone-500 font-medium">
          <p>© 2026 AWiRA Cosmetics Pakistan. All Rights Reserved. Owned by Awais Aslam.</p>
          <p className="mt-2 sm:mt-0">High-Performance Dermaceutics</p>
        </div>
      </footer>

      {/* DYNAMIC OVERLAY MODAL FOR TERMS / PRIVACY / COOKIE LEGAL AGREEMENTS */}
      {activeLegalModal && (
        <div className="fixed inset-0 bg-stone-950/80 backdrop-blur-xs z-55 flex items-center justify-center p-4">
          <div className="bg-[#121214] border border-stone-800 w-full max-w-xl rounded-2xl p-6 md:p-8 text-left max-h-[85vh] overflow-y-auto space-y-4 text-xs font-sans text-stone-300 leading-relaxed">
            
            <div className="flex justify-between items-center border-b border-stone-800 pb-3">
              <div className="flex items-center gap-2">
                <ShieldAlert className="text-[#BF9B30]" size={18} />
                <h3 className="font-serif text-sm font-extrabold uppercase tracking-wide text-stone-100">
                  {activeLegalModal === "terms" && "Terms of Use Agreement"}
                  {activeLegalModal === "privacy" && "Privacy & Personal Data Protection Policy"}
                  {activeLegalModal === "cookies" && "Cookie Declaration Code"}
                </h3>
              </div>
              <button 
                onClick={() => setActiveLegalModal(null)}
                className="p-1 rounded bg-stone-900 text-stone-400 hover:text-stone-200"
              >
                <X size={15} />
              </button>
            </div>

            {/* Terms of Use */}
            {activeLegalModal === "terms" && (
              <div className="space-y-3 pt-2">
                <p>Welcome to AWiRA Cosmetics Platform. These Terms of Use govern your access to the digital properties and verified retail order gateways of AWiRA Cosmetics, owned and managed by Awais Aslam.</p>
                <p><strong>1. Services & Orders:</strong> All orders checked out through are subject to chemical verification in DHA Phase 6 Lahore depots. We hold the absolute right to refuse or request secondary verification details for pending queues to safeguard patrons against cosmetic spam.</p>
                <p><strong>2. Liability:</strong> AWiRA formulations use certified clean bio-actives. While dermatologist approved, we advise performing standard 24-hour localized wrist patch tests to check individual skin responsiveness coefficients before complete application.</p>
                <p><strong>3. Shipping Commitments:</strong> Local delivery within Pakistan processes over 3 to 5 business loops. Any address modifications should be initiated through the Account section while status remains strictly "Pending".</p>
              </div>
            )}

            {/* Privacy Policy */}
            {activeLegalModal === "privacy" && (
              <div className="space-y-3 pt-2">
                <p>At AWiRA Cosmetics, we treat your dermatological and delivery profile with absolute confidence. All metadata remains protected under secure local nodes.</p>
                <p><strong>1. Data Minimization:</strong> To guarantee high-security transaction tracking, we display strictly limited and redacted order details (resembling Daraz & Temu standards) whenever client queries are resolved via the public search tracker.</p>
                <p><strong>2. Communications:</strong> We process and transmit immediate HTML receipt streams to client emails immediately upon checkout. No marketing, advertising, or toxic bleach newsletters are shared with external aggregates.</p>
                <p><strong>3. Access Rights:</strong> Users can query, cancel, or edit active pending deliveries by using their validated email key inside the customer Account portal.</p>
              </div>
            )}

            {/* Cookies Policy */}
            {activeLegalModal === "cookies" && (
              <div className="space-y-3 pt-2">
                <p>AWiRA Cosmetics uses simple, secure client-side cookies to preserve your aesthetic preferences and ensure optimal cart and checkout speeds.</p>
                <p><strong>1. Functional Cookies:</strong> Session arrays track items in your wishlist drawer and active bags to prevent user data loss across transient page navigation reloads.</p>
                <p><strong>2. Analytic Cookies:</strong> Anonymous click-flow behaviors assist our formulation designers in understanding high-demand categories (e.g. Vitamin C serums) to manage active raw inventory levels correctly.</p>
                <p><strong>3. Consent:</strong> By proceeding to utilize the features on our site, you agree to our pristine cookie security policy.</p>
              </div>
            )}

            <div className="flex justify-end pt-4 border-t border-stone-850">
              <button 
                onClick={() => setActiveLegalModal(null)}
                className="px-5 py-2.5 bg-[#BF9B30] text-stone-950 font-extrabold uppercase rounded shadow"
              >
                Accept and Close
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
