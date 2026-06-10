import React, { useState, useEffect } from "react";
import { 
  Clock, Eye, X, Edit2, CheckCircle2, AlertTriangle, RefreshCcw, FileText,
  Lock, UserCheck, ShoppingCart, Tag, UserPlus, LogOut, CheckCircle, 
  Trash2, Edit, Printer, Mail, Calendar, MapPin, Phone, Award, Plus, 
  Upload, Sparkles, LayoutGrid, EyeOff, Search, FileSignature
} from "lucide-react";
import { 
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, BarChart, Bar 
} from "recharts";
import { Product, Order, User, BeforeAfterTransformation, SitemapCategory, Billboard } from "../types";

interface UserPanelProps {
  orders: Order[];
  products: Product[];
  users: User[];
  transformations: BeforeAfterTransformation[];
  sitemaps: SitemapCategory[];
  categories: string[];
  billboards: Billboard[];
  onRefreshData: () => void;
  onUpdateOrderDetails: (id: string, name: string, email: string, phone: string, address: string, postalCode?: string) => Promise<void>;
  onCancelOrder: (id: string) => Promise<void>;
  onAddProduct: (prod: Omit<Product, "id">) => Promise<void>;
  onEditProduct: (id: string, prod: Omit<Product, "id">) => Promise<void>;
  onDeleteProduct: (id: string) => Promise<void>;
  onUpdateOrderStatus: (id: string, status: 'Pending' | 'Processing' | 'Shipped' | 'Completed' | 'Delivered' | 'Cancelled') => Promise<void>;
  onDeleteOrder: (id: string) => Promise<void>;
  onAddUser: (username: string, pass: string, type: 'admin' | 'staff') => Promise<void>;
  onDeleteUser: (id: string) => Promise<void>;
  onAddTransformation: (before: string, after: string, notes: string, userName: string) => Promise<void>;
  onDeleteTransformation: (id: string) => Promise<void>;
  onUpdateSitemap: (sitemaps: SitemapCategory[]) => Promise<void>;
  onAddCategory: (name: string) => Promise<void>;
  onEditCategory: (oldName: string, newName: string) => Promise<void>;
  onDeleteCategory: (name: string) => Promise<void>;
  onAddBillboard: (title: string, subtitle: string, discountBadge?: string, imageUrl?: string, couponCode?: string) => Promise<void>;
  onDeleteBillboard: (id: string) => Promise<void>;
}

export default function UserPanel({ 
  orders, 
  products,
  users,
  transformations,
  sitemaps,
  categories,
  billboards,
  onRefreshData,
  onUpdateOrderDetails,
  onCancelOrder,
  onAddProduct,
  onEditProduct,
  onDeleteProduct,
  onUpdateOrderStatus,
  onDeleteOrder,
  onAddUser,
  onDeleteUser,
  onAddTransformation,
  onDeleteTransformation,
  onUpdateSitemap,
  onAddCategory,
  onEditCategory,
  onDeleteCategory,
  onAddBillboard,
  onDeleteBillboard
}: UserPanelProps) {
  // Session Authentication & View Controller States
  const [usernameInput, setUsernameInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [isLogged, setIsLogged] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authError, setAuthError] = useState("");

  // Categories management states
  const [newCatName, setNewCatName] = useState("");
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [editingCatName, setEditingCatName] = useState<string | null>(null);
  const [renameCatValue, setRenameCatValue] = useState("");

  // Customer Tracking Form States
  const [trackerInput, setTrackerInput] = useState("");
  const [trackedQuery, setTrackedQuery] = useState("");
  const [hasTracked, setHasTracked] = useState(false);
  const [trackingMode, setTrackingMode] = useState<"order_id" | "email_phone">("order_id");
  const [orderIdInput, setOrderIdInput] = useState("");
  const [trackedOrder, setTrackedOrder] = useState<Order | null>(null);
  const [hasTrackedOrderId, setHasTrackedOrderId] = useState(false);

  // Active Selected item modals (Invoice/Printers)
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isEmailViewOpen, setIsEmailViewOpen] = useState(false);
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);

  // Edit Delivery Detail Modal
  const [isEditingOpen, setIsEditingOpen] = useState(false);
  const [editOrderName, setEditOrderName] = useState("");
  const [editOrderEmail, setEditOrderEmail] = useState("");
  const [editOrderPhone, setEditOrderPhone] = useState("");
  const [editOrderAddress, setEditOrderAddress] = useState("");
  const [editOrderPostal, setEditOrderPostal] = useState("");
  const [editError, setEditError] = useState("");
  const [editSuccess, setEditSuccess] = useState("");

  // Admin Active Tab switching
  const [activeAdminTab, setActiveAdminTab] = useState<"analytics" | "orders_list" | "products_list" | "before_after" | "sitemap_hub" | "users_hub" | "categories_control" | "billboards_control">("analytics");

  // Poster Banners Upload State
  const [billboardTitle, setBillboardTitle] = useState("");
  const [billboardSubtitle, setBillboardSubtitle] = useState("");
  const [billboardBadge, setBillboardBadge] = useState("");
  const [billboardUrl, setBillboardUrl] = useState("");
  const [billboardCoupon, setBillboardCoupon] = useState("");
  const [billboardFormMsg, setBillboardFormMsg] = useState("");

  // Admin Search states
  const [adminOrderSearch, setAdminOrderSearch] = useState("");

  // Product Inventory Add/Edit states
  const [isProductFormOpen, setIsProductFormOpen] = useState(false);
  const [editingProdId, setEditingProdId] = useState<string | null>(null);
  const [prodForm, setProdForm] = useState({
    name: "",
    category: categories.filter(c => c !== "All")[0] || "Serums",
    price: "",
    oldPrice: "",
    description: "",
    ingredients: "",
    imageEmoji: "🧴",
    rating: "5",
    reviewsCount: "12",
    imageUrl: "",
    videoUrl: ""
  });

  // Before & After Form states
  const [beforePicName, setBeforePicName] = useState("");
  const [newTransBefore, setNewTransBefore] = useState("");
  const [newTransAfter, setNewTransAfter] = useState("");
  const [newTransNotes, setNewTransNotes] = useState("");
  const [newTransUser, setNewTransUser] = useState("");
  const [transMsg, setTransMsg] = useState("");

  // Sitemap Management state
  const [localSitemaps, setLocalSitemaps] = useState<SitemapCategory[]>([]);

  // Users enrollment states
  const [newUserName, setNewUserName] = useState("");
  const [newUserPass, setNewUserPass] = useState("");
  const [newUserType, setNewUserType] = useState<'staff' | 'glowing_user'>("staff");
  const [userMsg, setUserMsg] = useState("");

  // Synchronize sitemaps state on mount
  useEffect(() => {
    if (sitemaps && sitemaps.length > 0) {
      setLocalSitemaps(sitemaps);
    }
  }, [sitemaps]);

  // Handle Local image uploading files into Base64 strings
  const handleLoadImageBase64 = (e: React.ChangeEvent<HTMLInputElement>, fieldSetter: (base64: string) => void) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === "string") {
          fieldSetter(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Login processing hook
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!usernameInput || !passwordInput) {
      setAuthError("Fill credentials.");
      return;
    }
    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: usernameInput, password: passwordInput })
      });
      const data = await res.json();
      if (data.success) {
        setIsLogged(true);
        setCurrentUser(data.user);
        setAuthError("");
        setUsernameInput("");
        setPasswordInput("");
        onRefreshData();
      } else {
        setAuthError(data.error || "Wrong admin or staff credentials.");
      }
    } catch {
      setAuthError("Central servers inactive. Ensure port 3000 is online.");
    }
  };

  const handleLogout = () => {
    setIsLogged(false);
    setCurrentUser(null);
  };

  // Customer tracking queries filter
  const filteredUserOrders = orders.filter((o) => {
    if (!hasTracked || !trackedQuery) return false;
    const q = trackedQuery.trim().toLowerCase();
    return o.email.toLowerCase().trim() === q || o.phone.trim() === q || o.orderNumber.toLowerCase().includes(q);
  });

  const handleTrackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!trackerInput.trim()) return;
    setTrackedQuery(trackerInput.trim());
    setHasTracked(true);
  };

  const handleClearTracker = () => {
    setTrackerInput("");
    setTrackedQuery("");
    setHasTracked(false);
  };

  const handleOrderIdTrackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderIdInput.trim()) return;
    const query = orderIdInput.trim().toLowerCase();
    
    // Find matching order by id or orderNumber
    const found = orders.find(o => 
      o.id.toLowerCase() === query || 
      o.orderNumber.toLowerCase().trim() === query ||
      o.orderNumber.replace(/[^a-zA-Z0-9]/g, "").toLowerCase() === query.replace(/[^a-zA-Z0-9]/g, "")
    );
    
    setTrackedOrder(found || null);
    setHasTrackedOrderId(true);
  };

  const handleClearOrderIdTracker = () => {
    setOrderIdInput("");
    setTrackedOrder(null);
    setHasTrackedOrderId(false);
  };

  // Customer pending details modification
  const handleTriggerEdit = (o: Order) => {
    setSelectedOrder(o);
    setEditOrderName(o.customerName);
    setEditOrderEmail(o.email);
    setEditOrderPhone(o.phone);
    setEditOrderAddress(o.address);
    setEditOrderPostal(o.postalCode || "");
    setEditError("");
    setEditSuccess("");
    setIsEditingOpen(true);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;
    if (!editOrderName || !editOrderEmail || !editOrderPhone || !editOrderAddress) {
      setEditError("Fields must be completely filled.");
      return;
    }
    try {
      await onUpdateOrderDetails(
        selectedOrder.id,
        editOrderName,
        editOrderEmail,
        editOrderPhone,
        editOrderAddress,
        editOrderPostal
      );
      setEditSuccess("Delivery properties modified in database.json.");
      onRefreshData();
      setTimeout(() => {
        setIsEditingOpen(false);
        setSelectedOrder(null);
      }, 1200);
    } catch {
      setEditError("Central communication latency.");
    }
  };

  // Manage inventories submission
  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prodForm.name || !prodForm.price) {
      alert("Introduce a label and unit value.");
      return;
    }
    const ingredientsArray = prodForm.ingredients
      .split(",")
      .map(i => i.trim())
      .filter(Boolean);

    const payload = {
      name: prodForm.name,
      category: prodForm.category,
      price: Number(prodForm.price),
      oldPrice: prodForm.oldPrice ? Number(prodForm.oldPrice) : undefined,
      description: prodForm.description,
      ingredients: ingredientsArray,
      imageEmoji: prodForm.imageEmoji,
      rating: Number(prodForm.rating),
      reviewsCount: Number(prodForm.reviewsCount),
      imageUrl: prodForm.imageUrl,
      videoUrl: prodForm.videoUrl
    };

    try {
      if (editingProdId) {
        await onEditProduct(editingProdId, payload);
      } else {
        await onAddProduct(payload);
      }
      setEditingProdId(null);
      setIsProductFormOpen(false);
      setProdForm({
        name: "",
        category: categories.filter(c => c !== "All")[0] || "Serums",
        price: "",
        oldPrice: "",
        description: "",
        ingredients: "",
        imageEmoji: "🧴",
        rating: "5",
        reviewsCount: "12",
        imageUrl: "",
        videoUrl: ""
      });
      onRefreshData();
    } catch {
      alert("Error saving item to catalog.");
    }
  };

  const triggerEditProductForm = (p: Product) => {
    setEditingProdId(p.id);
    setProdForm({
      name: p.name,
      category: p.category,
      price: String(p.price),
      oldPrice: p.oldPrice ? String(p.oldPrice) : "",
      description: p.description,
      ingredients: p.ingredients.join(", "),
      imageEmoji: p.imageEmoji,
      rating: String(p.rating),
      reviewsCount: String(p.reviewsCount),
      imageUrl: p.imageUrl || "",
      videoUrl: p.videoUrl || ""
    });
    setIsProductFormOpen(true);
  };

  // Before & After Transformation Submission
  const handleTransSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTransBefore || !newTransAfter || !newTransNotes || !newTransUser) {
      alert("Fill in all before and after parameters.");
      return;
    }
    try {
      await onAddTransformation(newTransBefore, newTransAfter, newTransNotes, newTransUser);
      setTransMsg("Transformation story persisted successfully!");
      setNewTransBefore("");
      setNewTransAfter("");
      setNewTransNotes("");
      setNewTransUser("");
      onRefreshData();
      setTimeout(() => setTransMsg(""), 3000);
    } catch {
      alert("Failed storing transformation on server.");
    }
  };

  // Edit Sitemap matrices
  const handleSitemapChange = (catIdx: number, linkIdx: number, field: "label" | "url", value: string) => {
    const nextMaps = [...localSitemaps];
    nextMaps[catIdx].links[linkIdx][field] = value;
    setLocalSitemaps(nextMaps);
  };

  const handleSitemapTitleChange = (catIdx: number, title: string) => {
    const nextMaps = [...localSitemaps];
    nextMaps[catIdx].title = title;
    setLocalSitemaps(nextMaps);
  };

  const handleSaveSitemapMatrix = async () => {
    try {
      await onUpdateSitemap(localSitemaps);
      alert("Sitemap configuration synced with server database!");
      onRefreshData();
    } catch {
      alert("Failed updating sitemap parameters.");
    }
  };

  // Staff User account enrollment
  const handleEnrollStaffSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserName || !newUserPass) {
      alert("Enter username and password coefficients.");
      return;
    }
    try {
      await onAddUser(newUserName, newUserPass, newUserType);
      setUserMsg(`Enrolled profile credentials for: ${newUserName} (${newUserType === "glowing_user" ? "Glowing User" : "Staff"})`);
      setNewUserName("");
      setNewUserPass("");
      setNewUserType("staff");
      onRefreshData();
      setTimeout(() => setUserMsg(""), 3500);
    } catch (err: any) {
      setUserMsg(err.message || "Enrollment error.");
    }
  };

  // GRAPH CALCULATIONS FOR LAST 30 DAYS (Recharts Setup)
  const generateRechartsData = () => {
    const dataset = [];
    const baseDate = new Date();
    baseDate.setDate(baseDate.getDate() - 29); // 30 days range

    for (let i = 0; i < 30; i++) {
      const current = new Date(baseDate);
      current.setDate(baseDate.getDate() + i);
      const dayLabel = current.toLocaleDateString("en-US", { month: "short", day: "numeric" });
      const isoStr = current.toISOString().split("T")[0];

      // Calculate matching actual orders placed on this date
      const daysOrders = orders.filter(o => o.date === isoStr);
      const ordersCount = daysOrders.length;
      const daysRevenue = daysOrders.reduce((sum, o) => sum + o.totalAmount, 0);

      dataset.push({
        dateStr: dayLabel,
        "Order Volume": ordersCount,
        "Total Revenue (Rs)": daysRevenue
      });
    }
    return dataset;
  };

  const chartData = generateRechartsData();
  const summaryRevenueTotal = orders.reduce((sum, o) => sum + o.totalAmount, 0);
  const summaryOrdersTotal = orders.length;

  // Filter administration view list by order search querying criteria
  const adminFilteredOrders = orders.filter(o => {
    const s = adminOrderSearch.trim().toLowerCase();
    if (!s) return true;
    return (
      o.orderNumber.toLowerCase().includes(s) ||
      o.customerName.toLowerCase().includes(s) ||
      o.email.toLowerCase().includes(s) ||
      o.phone.includes(s) ||
      o.status.toLowerCase().includes(s)
    );
  });

  return (
    <div id="account-hub" className="bg-[#121214] text-stone-100 border border-stone-800 p-4 md:p-8 rounded-3xl text-left select-none relative space-y-8 no-print min-h-[50vh]">
      
      {/* SECTION BANNER BRAND */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between border-b border-stone-800 pb-5 gap-4">
        <div>
          <span className="text-[10px] font-bold text-[#BF9B30] tracking-[3px] uppercase block mb-1">
            ✦ Unified Clinical Portal ✦
          </span>
          <h2 className="font-serif text-2xl md:text-3xl font-extrabold text-stone-100 uppercase tracking-wider">
            AWiRA <span className="italic text-[#BF9B30]">Accounts Section</span>
          </h2>
          <p className="text-xs text-stone-400 mt-1 max-w-xl">
            Access secure client order history tracking, or authenticate as clinical administrator staff to evaluate 30-day graphics, manage inventories, sitemaps, and Before/After transformations.
          </p>
        </div>

        {/* ADMIN AUTHENTICATED CHANGER CONTROLLER */}
        <div className="flex items-center gap-3">
          {isLogged ? (
            <div className="flex items-center gap-2 bg-stone-900 border border-stone-800 px-4 py-2 rounded-xl">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-[11px] font-mono text-stone-300 uppercase tracking-wider">
                Active Staff: <strong className="text-[#BF9B30]">{currentUser?.username}</strong>
              </span>
              <button 
                onClick={handleLogout}
                className="ml-3 text-[10px] font-bold text-rose-500 hover:text-rose-400 uppercase tracking-widest bg-transparent p-0 border-none"
              >
                Logout
              </button>
            </div>
          ) : (
            <div className="text-xs text-stone-400 flex items-center gap-2">
              <span className="text-stone-500 font-medium">Internal Employee?</span>
              <a 
                href="#admin-login-lock" 
                onClick={(e) => {
                  e.preventDefault();
                  const target = document.getElementById("admin-login-form");
                  if (target) target.scrollIntoView({ behavior: "smooth" });
                }}
                className="text-[#BF9B30] font-bold hover:underline"
              >
                Unlock Administrator Tab
              </a>
            </div>
          )}
        </div>
      </div>

      {/* RENDER ADMIN PANEL IF LOGGED IN */}
      {isLogged ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* DASHBOARD Left tab options */}
          <div className="lg:col-span-3 flex flex-row lg:flex-col gap-1.5 overflow-x-auto pb-2 lg:pb-0 scrollbar-none border-b lg:border-b-0 lg:border-r border-stone-800 lg:pr-6">
            <button
              onClick={() => setActiveAdminTab("analytics")}
              className={`flex items-center gap-2.5 px-4 py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap ${
                activeAdminTab === "analytics"
                  ? "bg-[#BF9B30] text-stone-950 font-extrabold"
                  : "bg-transparent text-stone-400 hover:text-stone-100 hover:bg-stone-900"
              }`}
            >
              <LayoutGrid size={15} /> 30-Day Dashboard
            </button>
            <button
              onClick={() => setActiveAdminTab("orders_list")}
              className={`flex items-center gap-2.5 px-4 py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap ${
                activeAdminTab === "orders_list"
                  ? "bg-[#BF9B30] text-stone-950 font-extrabold"
                  : "bg-transparent text-stone-400 hover:text-stone-100 hover:bg-stone-900"
              }`}
            >
              <ShoppingCart size={15} /> Orders Manager ({orders.length})
            </button>
            <button
              onClick={() => setActiveAdminTab("products_list")}
              className={`flex items-center gap-2.5 px-4 py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap ${
                activeAdminTab === "products_list"
                  ? "bg-[#BF9B30] text-stone-950 font-extrabold"
                  : "bg-transparent text-stone-400 hover:text-stone-100 hover:bg-stone-900"
              }`}
            >
              <Tag size={15} /> Catalog Inventory
            </button>
            <button
              onClick={() => setActiveAdminTab("before_after")}
              className={`flex items-center gap-2.5 px-4 py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap ${
                activeAdminTab === "before_after"
                  ? "bg-[#BF9B30] text-stone-950 font-extrabold"
                  : "bg-transparent text-stone-400 hover:text-stone-100 hover:bg-stone-900"
              }`}
            >
              <Award size={15} /> Before & After Slider
            </button>
            <button
              onClick={() => setActiveAdminTab("sitemap_hub")}
              className={`flex items-center gap-2.5 px-4 py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap ${
                activeAdminTab === "sitemap_hub"
                  ? "bg-[#BF9B30] text-stone-950 font-extrabold"
                  : "bg-transparent text-stone-400 hover:text-stone-100 hover:bg-stone-900"
              }`}
            >
              <MapPin size={15} /> Dynamic Sitemap
            </button>
            <button
              onClick={() => setActiveAdminTab("categories_control")}
              className={`flex items-center gap-2.5 px-4 py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap ${
                activeAdminTab === "categories_control"
                  ? "bg-[#BF9B30] text-stone-950 font-extrabold"
                  : "bg-transparent text-stone-400 hover:text-stone-100 hover:bg-stone-900"
              }`}
            >
              <LayoutGrid size={15} /> Configure Categories
            </button>
            {(currentUser?.type === "admin" || currentUser?.username === "admin" || currentUser?.username === "awira admin") && (
              <button
                onClick={() => setActiveAdminTab("users_hub")}
                className={`flex items-center gap-2.5 px-4 py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap ${
                  activeAdminTab === "users_hub"
                    ? "bg-[#BF9B30] text-stone-950 font-extrabold"
                    : "bg-transparent text-stone-400 hover:text-stone-100 hover:bg-stone-900"
                }`}
              >
                <UserPlus size={15} /> Staff Enroller
              </button>
            )}
          </div>

          {/* DASHBOARD RIGHT Tab Panels */}
          <div className="lg:col-span-9 bg-stone-950 border border-stone-800 p-5 md:p-6 rounded-2xl min-h-[400px]">
            
            {/* ANALYTICS PANEL */}
            {activeAdminTab === "analytics" && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs uppercase tracking-wider font-extrabold text-[#BF9B30]">30-Day Performance Visualizations</h3>
                  <span className="text-[10px] text-stone-500 block font-mono">EST. 2026 - JUNE 6</span>
                </div>

                {/* KPI metrics row elements */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="bg-stone-900 border border-stone-800 p-4 rounded-xl space-y-1">
                    <p className="text-[10px] text-stone-400 uppercase tracking-widest">Aggregate Net Income</p>
                    <p className="text-2xl font-bold font-mono text-[#BF9B30]">Rs {summaryRevenueTotal}</p>
                    <span className="text-[9px] text-emerald-400 block">✦ 100% Organically Verified</span>
                  </div>
                  <div className="bg-stone-900 border border-stone-800 p-4 rounded-xl space-y-1">
                    <p className="text-[10px] text-stone-400 uppercase tracking-widest">Formulated Shipments</p>
                    <p className="text-2xl font-bold font-mono text-[#BF9B30]">{summaryOrdersTotal}</p>
                    <span className="text-[9px] text-emerald-400 block">✦ Active packaging queues verified</span>
                  </div>
                  <div className="bg-stone-900 border border-stone-800 p-4 rounded-xl space-y-1">
                    <p className="text-[10px] text-stone-400 uppercase tracking-widest">Dermaceutical Catalog Sku</p>
                    <p className="text-2xl font-bold font-mono text-[#BF9B30]">{products.length}</p>
                    <span className="text-[9px] text-stone-300 block">✦ Clinical components recorded</span>
                  </div>
                </div>

                {/* GRAPH 1: Order volume tendencies */}
                <div className="space-y-2">
                  <h4 className="text-[11px] font-bold text-stone-400 uppercase tracking-wider">30-Day Daily Order Frequency Distribution Chart</h4>
                  <div className="w-full h-64 bg-stone-900/50 p-2.5 border border-stone-800/40 rounded-xl">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={chartData}>
                        <defs>
                          <linearGradient id="colorOrders" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#BF9B30" stopOpacity={0.4}/>
                            <stop offset="95%" stopColor="#BF9B30" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid stroke="#2e2e30" strokeDasharray="3 3" />
                        <XAxis dataKey="dateStr" stroke="#888" fontSize={9} />
                        <YAxis stroke="#888" fontSize={9} allowDecimals={false} />
                        <Tooltip contentStyle={{ backgroundColor: "#111", border: "1px solid #333", color: "#fff", fontSize: 11 }} />
                        <Area type="monotone" dataKey="Order Volume" stroke="#BF9B30" strokeWidth={2.5} fillOpacity={1} fill="url(#colorOrders)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* GRAPH 2: Revenue sums tendencies */}
                <div className="space-y-2 pt-2">
                  <h4 className="text-[11px] font-bold text-stone-400 uppercase tracking-wider">30-Day Daily Accumulative Revenue Inflow Dynamics</h4>
                  <div className="w-full h-64 bg-stone-900/50 p-2.5 border border-stone-800/40 rounded-xl">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData}>
                        <CartesianGrid stroke="#2e2e30" strokeDasharray="3 3" />
                        <XAxis dataKey="dateStr" stroke="#888" fontSize={9} />
                        <YAxis stroke="#888" fontSize={9} />
                        <Tooltip contentStyle={{ backgroundColor: "#111", border: "1px solid #333", color: "#fff", fontSize: 11 }} />
                        <Bar dataKey="Total Revenue (Rs)" fill="#BF9B30" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

              </div>
            )}

            {/* ORDERS MANAGER */}
            {activeAdminTab === "orders_list" && (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-stone-800 pb-3">
                  <h3 className="text-xs uppercase tracking-wider font-extrabold text-[#BF9B30]">Verify Client Dispatches Matrix</h3>
                  <button 
                    onClick={onRefreshData}
                    className="text-[10px] font-bold text-stone-300 bg-stone-900 border border-stone-800 px-3 py-1 rounded hover:bg-stone-800 flex items-center gap-1 uppercase font-mono"
                  >
                    <RefreshCcw size={11} /> Sync Central logs
                  </button>
                </div>

                {/* Order search query input specifically requested */}
                <div className="relative">
                  <Search size={16} className="absolute left-3.5 top-3.5 text-stone-400" />
                  <input 
                    type="text"
                    value={adminOrderSearch}
                    onChange={(e) => setAdminOrderSearch(e.target.value)}
                    placeholder="Search incoming orders by Order No., customer name, contacts, statuses..."
                    className="w-full bg-stone-900 text-xs border border-stone-800 p-3.5 pl-10 rounded-xl text-stone-100 hover:border-[#BF9B30]/30 focus:outline-none focus:ring-1 focus:ring-[#BF9B30] font-sans"
                  />
                </div>

                {adminFilteredOrders.length === 0 ? (
                  <p className="py-12 italic text-center text-stone-500 text-sm font-serif">
                    No orders matching search criteria: "{adminOrderSearch}" found.
                  </p>
                ) : (
                  <div className="space-y-3.5 overflow-y-auto max-h-[80vh] pr-1.5">
                    {adminFilteredOrders.map((o) => (
                      <div 
                        key={o.id} 
                        className="p-4 bg-stone-900 border border-stone-800 hover:border-stone-700/60 transition-all rounded-xl grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-sans items-center"
                      >
                        <div className="space-y-1 text-left">
                          <span className="font-mono text-stone-100 font-bold text-xs flex items-center gap-1.5">
                            {o.orderNumber}
                          </span>
                          <span className="text-[10px] text-stone-500 block">Created: 6 June 2026</span>
                          <span className={`inline-block mt-1 px-2 py-0.5 text-[8.5px] font-extrabold uppercase tracking-wide rounded-full border ${
                            o.status === "Completed" || o.status === "Delivered" ? "bg-emerald-950/45 text-emerald-400 border-emerald-800" :
                            o.status === "Shipped" ? "bg-indigo-950/45 text-indigo-400 border-indigo-900 animate-pulse" :
                            o.status === "Processing" ? "bg-teal-950/45 text-teal-400 border-teal-900 animate-pulse" :
                            o.status === "Cancelled" ? "bg-rose-950/45 text-rose-500 border-rose-900" :
                            "bg-amber-950/45 text-amber-500 border-amber-900"
                          }`}>
                            {o.status === "Completed" ? "DELIVERED" : o.status}
                          </span>
                        </div>

                        <div className="text-left space-y-0.5">
                          <p className="font-bold text-stone-200 text-xs">{o.customerName}</p>
                          <p className="text-[10px] text-stone-400">Phone: {o.phone}</p>
                          <p className="text-[10px] text-stone-400">Email: {o.email}</p>
                          <p className="text-[10px] text-stone-400 line-clamp-1">Loc: {o.address}</p>
                        </div>

                        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-end gap-2.5">
                          <div className="text-right sm:pr-2.5">
                            <span className="font-mono font-bold text-[#BF9B30] text-sm block">Rs {o.totalAmount}</span>
                            <span className="text-[9px] text-stone-500 block">({o.items.length} items linked)</span>
                          </div>

                          <div className="flex gap-2 flex-wrap items-center">
                            <select
                              value={o.status}
                              onChange={(e) => onUpdateOrderStatus(o.id, e.target.value as any)}
                              className="bg-stone-800 hover:bg-stone-750 text-stone-200 border border-stone-700 rounded-lg p-1.5 text-[10px] uppercase font-bold tracking-wider focus:outline-none focus:ring-1 focus:ring-[#BF9B30]"
                            >
                              <option value="Pending">Pending</option>
                              <option value="Processing">Processing</option>
                              <option value="Shipped">Shipped</option>
                              <option value="Completed">Delivered</option>
                              <option value="Cancelled">Cancelled</option>
                            </select>

                            <button
                              onClick={() => {
                                setSelectedOrder(o);
                                setShowInvoiceModal(true);
                              }}
                              className="p-1.5 bg-stone-800 text-stone-200 border border-stone-700 hover:border-[#BF9B30]/30 rounded cursor-pointer"
                              title="Invoice printer"
                            >
                              <Printer size={13} />
                            </button>
                            <button
                              onClick={async () => {
                                if (confirm("Proceed to permanently delete order records from nodes?")) {
                                  await onDeleteOrder(o.id);
                                  onRefreshData();
                                }
                              }}
                              className="p-1.5 bg-stone-800 text-rose-500 border border-stone-700 hover:bg-stone-700 rounded cursor-pointer"
                              title="Delete Order record"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </div>

                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* CATALOG INVENTORY EDITOR LIST */}
            {activeAdminTab === "products_list" && (
              <div className="space-y-4">
                <div className="flex justify-between items-center border-b border-stone-800 pb-3">
                  <h3 className="text-xs uppercase tracking-wider font-extrabold text-[#BF9B30]">Manage Active Collections Inventory</h3>
                  <button 
                    onClick={() => {
                      setEditingProdId(null);
                      setProdForm({
                        name: "",
                        category: categories.filter(c => c !== "All")[0] || "Serums",
                        price: "",
                        oldPrice: "",
                        description: "",
                        ingredients: "",
                        imageEmoji: "🧴",
                        rating: "5",
                        reviewsCount: "12",
                        imageUrl: ""
                      });
                      setIsProductFormOpen(true);
                    }}
                    className="flex items-center gap-1.5 px-3.5 py-2 bg-[#BF9B30] text-stone-950 font-extrabold text-[11px] uppercase tracking-wider rounded-xl hover:bg-[#9F7E1E] transition-colors cursor-pointer"
                  >
                    <Plus size={13} /> Add Sku Element
                  </button>
                </div>

                {/* Interactive creation layout */}
                {isProductFormOpen && (
                  <form onSubmit={handleProductSubmit} className="bg-stone-900 border border-[#BF9B30]/30 p-5 rounded-2xl space-y-4 text-xs">
                    <h4 className="font-bold text-[#BF9B30] uppercase tracking-wider">
                      {editingProdId ? "Edit Product Ingredients / Assets" : "Enroll New Active Skincare Item"}
                    </h4>

                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                      <div className="md:col-span-4">
                        <label className="block text-[10px] uppercase font-bold text-stone-400 mb-1">Product Name</label>
                        <input 
                          type="text" 
                          value={prodForm.name}
                          onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })}
                          className="w-full bg-stone-950 border border-stone-800 rounded-lg p-2.5 text-stone-100 placeholder-stone-600 focus:outline-none focus:border-[#BF9B30]"
                          placeholder="e.g. Cleansing Face Wash"
                          required
                        />
                      </div>
                      <div className="md:col-span-4">
                        <label className="block text-[10px] uppercase font-bold text-stone-400 mb-1">Select Category</label>
                        <select 
                          value={prodForm.category}
                          onChange={(e) => setProdForm({ ...prodForm, category: e.target.value })}
                          className="w-full bg-stone-950 border border-stone-800 rounded-lg p-2.5 text-stone-100 focus:outline-none focus:border-[#BF9B30]"
                        >
                          {categories.filter(c => c !== "All").map(c => (
                            <option key={c} value={c}>{c}</option>
                          ))}
                        </select>
                      </div>
                      <div className="md:col-span-4">
                        <label className="block text-[10px] uppercase font-bold text-stone-400 mb-1">Actives Icon Emoji</label>
                        <input 
                          type="text" 
                          value={prodForm.imageEmoji}
                          onChange={(e) => setProdForm({ ...prodForm, imageEmoji: e.target.value })}
                          className="w-full bg-stone-950 border border-stone-800 rounded-lg p-2.5 text-stone-100 focus:outline-none focus:border-[#BF9B30]"
                          placeholder="🧴"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                      <div className="md:col-span-4">
                        <label className="block text-[10px] uppercase font-bold text-stone-400 mb-1">Product Price (Rs)</label>
                        <input 
                          type="number" 
                          value={prodForm.price}
                          onChange={(e) => setProdForm({ ...prodForm, price: e.target.value })}
                          className="w-full bg-stone-950 border border-stone-800 rounded-lg p-2.5 text-stone-100 font-mono focus:outline-none"
                          required
                        />
                      </div>
                      <div className="md:col-span-4">
                        <label className="block text-[10px] uppercase font-bold text-stone-400 mb-1">Old MSRP Price (Optional)</label>
                        <input 
                          type="number" 
                          value={prodForm.oldPrice}
                          onChange={(e) => setProdForm({ ...prodForm, oldPrice: e.target.value })}
                          className="w-full bg-stone-950 border border-stone-800 rounded-lg p-2.5 text-stone-100 font-mono focus:outline-none"
                        />
                      </div>
                      <div className="md:col-span-4">
                        <label className="block text-[10px] uppercase font-bold text-stone-400 mb-1">Reviews rating count</label>
                        <input 
                          type="number" 
                          value={prodForm.reviewsCount}
                          onChange={(e) => setProdForm({ ...prodForm, reviewsCount: e.target.value })}
                          className="w-full bg-stone-950 border border-stone-800 rounded-lg p-2.5 text-stone-100 font-mono focus:outline-none"
                        />
                      </div>
                    </div>

                    {/* PHYSICAL IMAGE ASSET UPLOADER SPECIFICALLY REQUESTED */}
                    <div className="p-3.5 bg-stone-950 border border-stone-800 rounded-lg space-y-2">
                      <label className="block text-[10px] uppercase font-bold text-[#BF9B30]">Upload Actual Product Cosmetics Picture (Instead of Emoji)</label>
                      <div className="flex items-center gap-4">
                        <div className="flex-1">
                          <input 
                            type="file" 
                            accept="image/*"
                            onChange={(e) => handleLoadImageBase64(e, (b64) => setProdForm({ ...prodForm, imageUrl: b64 }))}
                            className="hidden"
                            id="product-inventory-uploader"
                          />
                          <label 
                            htmlFor="product-inventory-uploader"
                            className="flex items-center justify-center gap-2 p-3 bg-stone-900 border border-dashed border-stone-800 hover:border-amber-400 rounded-xl cursor-pointer text-stone-400 hover:text-stone-100 transition-colors"
                          >
                            <Upload size={14} /> {prodForm.imageUrl ? "Picture Assets Loaded ✔" : "Drag-&-Drop or click to upload file"}
                          </label>
                        </div>
                        {prodForm.imageUrl && (
                          <div className="relative group w-14 h-14 bg-stone-900 border border-stone-800 rounded-lg overflow-hidden flex items-center justify-center">
                            <img src={prodForm.imageUrl} className="w-full h-full object-cover" alt="cosmetic upload preview" />
                            <button
                              type="button"
                              onClick={() => setProdForm({ ...prodForm, imageUrl: "" })}
                              className="absolute top-0 right-0 p-0.5 bg-rose-600 rounded-full text-white"
                              title="Clear visual"
                            >
                              <X size={10} />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="p-3.5 bg-stone-955 border border-stone-800 rounded-lg space-y-2">
                      <label className="block text-[10px] uppercase font-bold text-[#BF9B30]">Product Skincare Guide Video Reel (YouTube Embed or Video Link)</label>
                      <input 
                        type="text" 
                        value={prodForm.videoUrl || ""}
                        onChange={(e) => setProdForm({ ...prodForm, videoUrl: e.target.value })}
                        className="w-full bg-[#121214] border border-stone-800 text-stone-100 rounded-lg p-2.5 focus:outline-none focus:border-[#BF9B30] text-xs font-mono font-sans"
                        placeholder="e.g. https://www.youtube.com/embed/dQw4w9WgXcQ"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase font-bold text-stone-400 mb-1">Actives (Commas separated values)</label>
                      <input 
                        type="text" 
                        value={prodForm.ingredients}
                        onChange={(e) => setProdForm({ ...prodForm, ingredients: e.target.value })}
                        className="w-full bg-stone-950 border border-stone-800 rounded-lg p-2.5 text-stone-100 focus:outline-none"
                        placeholder="e.g. Retinol 0.5%, Bakuchiol Ext, Organic Squalane"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase font-bold text-stone-400 mb-1">Description</label>
                      <textarea 
                        value={prodForm.description}
                        onChange={(e) => setProdForm({ ...prodForm, description: e.target.value })}
                        className="w-full bg-stone-950 border border-stone-800 rounded-lg p-2.5 text-stone-100 focus:outline-none"
                        rows={2.5}
                      />
                    </div>

                    <div className="flex gap-2">
                      <button 
                        type="submit"
                        className="px-5 py-2.5 bg-[#BF9B30] text-stone-950 font-extrabold uppercase rounded-lg hover:bg-amber-500"
                      >
                        Save Formulation SKU
                      </button>
                      <button 
                        type="button"
                        onClick={() => setIsProductFormOpen(false)}
                        className="px-5 py-2.5 bg-stone-800 text-stone-300 rounded-lg hover:text-stone-100"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}

                {/* Grid layout */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {products.map((p) => (
                    <div key={p.id} className="p-4 bg-stone-900 border border-stone-800 rounded-xl flex items-start gap-3.5 hover:border-[#BF9B30]/30 transition-all text-xs font-sans">
                      <div className="w-14 h-14 flex items-center justify-center bg-stone-950 border border-stone-800 rounded-lg overflow-hidden shrink-0">
                        {p.imageUrl ? (
                          <img src={p.imageUrl} alt={p.name} className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-3xl">{p.imageEmoji}</span>
                        )}
                      </div>
                      <div className="text-left flex-1 space-y-1">
                        <span className="text-[9px] font-bold text-[#BF9B30] uppercase tracking-wider block font-mono">
                          {p.category}
                        </span>
                        <h4 className="font-bold text-stone-200 text-xs lines-clamp-1">{p.name}</h4>
                        <div className="font-mono text-stone-400 font-bold">
                          Rs {p.price} {p.oldPrice && <span className="line-through text-[10px] text-stone-600 block sm:inline ml-1 font-normal">Rs {p.oldPrice}</span>}
                        </div>
                        <p className="text-[10.5px] text-stone-500 line-clamp-2 leading-relaxed">{p.description}</p>
                        
                        <div className="flex gap-3 pt-1.5">
                          <button
                            onClick={() => triggerEditProductForm(p)}
                            className="text-[#BF9B30] uppercase font-bold hover:underline text-[9.5px] tracking-wide block"
                          >
                            Edit
                          </button>
                          <button
                            onClick={async () => {
                              if (confirm(`Delete ${p.name} permanently?`)) {
                                await onDeleteProduct(p.id);
                                onRefreshData();
                              }
                            }}
                            className="text-rose-500 uppercase font-bold hover:underline text-[9.5px] tracking-wide block"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

              </div>
            )}

            {/* BEFORE & AFTER SLIDERS FORM PERSISTENCE CHANNELS */}
            {activeAdminTab === "before_after" && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-xs uppercase tracking-wider font-extrabold text-[#BF9B30] border-b border-stone-800 pb-3">
                    Register Before/After Clinical Transformations Stories
                  </h3>
                  <p className="text-stone-400 text-xs mt-1">
                    Upload clinical active results from your patient panels. Adding a story here will instantly compile and reflect on the homepage before-after display!
                  </p>
                </div>

                {transMsg && (
                  <p className="p-2 text-xs bg-emerald-900/30 text-emerald-400 border border-emerald-800 rounded-lg font-semibold">
                    {transMsg}
                  </p>
                )}

                <form onSubmit={handleTransSubmit} className="bg-stone-900 border border-stone-800 p-5 rounded-2xl space-y-4 text-xs">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] uppercase font-bold text-stone-400 mb-1">Skin Patient / Patron Alias</label>
                      <input 
                        type="text" 
                        value={newTransUser}
                        onChange={(e) => setNewTransUser(e.target.value)}
                        className="w-full bg-stone-950 border border-stone-800 rounded-lg p-2.5 text-stone-100 focus:outline-none"
                        placeholder="e.g. Zainab M."
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase font-bold text-stone-400 mb-1">Transformation Notes / Skin Issue Description</label>
                      <input 
                        type="text" 
                        value={newTransNotes}
                        onChange={(e) => setNewTransNotes(e.target.value)}
                        className="w-full bg-stone-950 border border-stone-800 rounded-lg p-2.5 text-stone-100 focus:outline-none"
                        placeholder="e.g. Faded intense melasma and clinical pore sizes after Retinol renew sessions."
                        required
                      />
                    </div>
                  </div>

                  {/* DOUBLE PICTURES UPLOADER CHANNELS COMPREHENSIVE */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-stone-950 border border-stone-800 p-4 rounded-xl">
                    <div className="space-y-1.5">
                      <label className="block text-[10px] uppercase font-bold text-rose-400">1. Upload Before Photo</label>
                      <input 
                        type="file" 
                        accept="image/*"
                        id="before-pic-uploader"
                        onChange={(e) => handleLoadImageBase64(e, setNewTransBefore)}
                        className="hidden"
                      />
                      <label 
                        htmlFor="before-pic-uploader"
                        className="flex items-center justify-center gap-1.5 p-3 bg-stone-900 border border-dashed border-stone-800 hover:border-rose-400 hover:text-rose-400 text-stone-400 rounded-lg cursor-pointer transition-colors"
                      >
                        <Upload size={13} /> {newTransBefore ? "Before Loaded ✔" : "Select Before Image"}
                      </label>
                      {newTransBefore && (
                        <div className="h-28 rounded-lg overflow-hidden bg-stone-900 border border-stone-800">
                          <img src={newTransBefore} className="w-full h-full object-cover" alt="Before skincare treatment" />
                        </div>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-[10px] uppercase font-bold text-emerald-400">2. Upload After Photo</label>
                      <input 
                        type="file" 
                        accept="image/*"
                        id="after-pic-uploader"
                        onChange={(e) => handleLoadImageBase64(e, setNewTransAfter)}
                        className="hidden"
                      />
                      <label 
                        htmlFor="after-pic-uploader"
                        className="flex items-center justify-center gap-1.5 p-3 bg-stone-900 border border-dashed border-stone-800 hover:border-emerald-400 hover:text-emerald-400 text-stone-400 rounded-lg cursor-pointer transition-colors"
                      >
                        <Upload size={13} /> {newTransAfter ? "After Loaded ✔" : "Select After Image"}
                      </label>
                      {newTransAfter && (
                        <div className="h-28 rounded-lg overflow-hidden bg-stone-900 border border-stone-800">
                          <img src={newTransAfter} className="w-full h-full object-cover" alt="After skincare treatment" />
                        </div>
                      )}
                    </div>
                  </div>

                  <button 
                    type="submit"
                    className="px-6 py-3 bg-[#BF9B30] text-stone-950 font-extrabold uppercase tracking-widest rounded-xl hover:bg-amber-500 font-sans cursor-pointer block"
                  >
                    Enroll Clinical Story Link
                  </button>
                </form>

                {/* List exist logs */}
                <div className="space-y-3.5">
                  <h4 className="text-[11px] font-bold uppercase tracking-wider text-stone-400">Currently Persisted Transformations Collections</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {transformations.map((t) => (
                      <div key={t.id} className="p-3 bg-stone-900 border border-stone-800 rounded-xl flex items-center justify-between text-xs hover:border-[#BF9B30]/30 transition-all">
                        <div className="flex items-center gap-2.5 text-left">
                          <div className="flex -space-x-2">
                            <img src={t.beforeImage} className="w-8 h-8 rounded-full border border-stone-950 object-cover" alt="before thumbnail" />
                            <img src={t.afterImage} className="w-8 h-8 rounded-full border border-stone-950 object-cover" alt="after thumbnail" />
                          </div>
                          <div>
                            <p className="font-bold text-stone-300">{t.userName}</p>
                            <p className="text-[10px] text-stone-500 line-clamp-1">{t.notes}</p>
                          </div>
                        </div>
                        <button
                          onClick={async () => {
                            if (confirm(`Permanently remove transform log for ${t.userName}?`)) {
                              await onDeleteTransformation(t.id);
                              onRefreshData();
                            }
                          }}
                          className="text-stone-500 hover:text-rose-500 p-1.5"
                          title="Purge log"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            )}

            {/* SITEMAP HUB */}
            {activeAdminTab === "sitemap_hub" && (
              <div className="space-y-4">
                <div className="flex justify-between items-center border-b border-stone-800 pb-3">
                  <h3 className="text-xs uppercase tracking-wider font-extrabold text-[#BF9B30]">Editable Interactive Sitemap System</h3>
                  <button 
                    onClick={handleSaveSitemapMatrix}
                    className="px-4 py-2 bg-[#BF9B30] text-stone-950 font-extrabold text-[11px] uppercase tracking-wider rounded-xl hover:bg-amber-500 transition-colors cursor-pointer"
                  >
                    Commit Sitemap updates
                  </button>
                </div>
                <p className="text-stone-400 text-xs text-left">
                  Configure footer navigation structures dynamically. Any adjustments made within these grids will automatically write and reflect under the global footer pages grid.
                </p>

                <div className="space-y-6">
                  {localSitemaps.map((cat, catIdx) => (
                    <div key={catIdx} className="bg-stone-900 border border-stone-800 p-4 rounded-2xl text-xs space-y-3">
                      <div className="text-left w-full">
                        <label className="block text-[9px] uppercase tracking-widest text-stone-500 mb-1">Footer Column Category Name</label>
                        <input 
                          type="text" 
                          value={cat.title}
                          onChange={(e) => handleSitemapTitleChange(catIdx, e.target.value)}
                          className="w-full max-w-sm bg-stone-950 border border-stone-800 rounded-lg p-2 font-bold text-stone-300 focus:outline-[#BF9B30]"
                        />
                      </div>

                      <div className="space-y-2 border-t border-stone-800 pt-3">
                        <label className="block text-[9px] uppercase tracking-wider text-stone-400 mb-1">Column Content Links</label>
                        {cat.links?.map((lnk, linkIdx) => (
                          <div key={linkIdx} className="grid grid-cols-2 gap-3">
                            <input 
                              type="text" 
                              value={lnk.label}
                              onChange={(e) => handleSitemapChange(catIdx, linkIdx, "label", e.target.value)}
                              placeholder="Link label"
                              className="bg-stone-950 border border-stone-800 p-2 text-stone-300 rounded focus:outline-none"
                            />
                            <input 
                              type="text" 
                              value={lnk.url}
                              onChange={(e) => handleSitemapChange(catIdx, linkIdx, "url", e.target.value)}
                              placeholder="Directing path (e.g. #shop-catalog)"
                              className="bg-stone-950 border border-stone-800 p-2 text-stone-300 rounded focus:outline-none font-mono"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* DYNAMIC CATEGORIES MANAGER PANEL */}
            {activeAdminTab === "categories_control" && (
              <div className="space-y-6 text-left">
                <div>
                  <h3 className="text-xs uppercase tracking-wider font-extrabold text-[#BF9B30] border-b border-stone-800 pb-3">
                    Skincare Categories Manager
                  </h3>
                  <p className="text-xs text-stone-400 mt-1">
                    Configure custom product classification. Adding, renaming or removing categories dynamically cascades and updates associated inventory.
                  </p>
                </div>

                {/* Form to Create New Category */}
                <div className="bg-stone-900 border border-stone-800 p-4 rounded-xl space-y-3">
                  <p className="text-[10px] font-bold text-[#BF9B30] uppercase tracking-wider font-mono">✦ Create New Classification</p>
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      if (!newCatName.trim()) return;
                      setIsAddingCategory(true);
                      try {
                        await onAddCategory(newCatName.trim());
                        setNewCatName("");
                      } catch (err) {
                        alert("Fail to add category: centralized timeout.");
                      } finally {
                        setIsAddingCategory(false);
                      }
                    }}
                    className="flex gap-2"
                  >
                    <input
                      type="text"
                      placeholder="e.g. Exfoliants, Eye Masks, Cleansers..."
                      value={newCatName}
                      onChange={(e) => setNewCatName(e.target.value)}
                      className="flex-grow bg-[#121214] border border-stone-800 rounded-lg px-3 py-2 text-xs text-stone-100 focus:outline-none focus:border-[#BF9B30] font-sans"
                      required
                    />
                    <button
                      type="submit"
                      disabled={isAddingCategory}
                      className="px-5 py-2 bg-[#BF9B30] hover:bg-amber-500 text-stone-950 text-xs font-bold uppercase rounded-lg disabled:opacity-50 transition-colors cursor-pointer"
                    >
                      {isAddingCategory ? "Adding..." : "Add Category"}
                    </button>
                  </form>
                </div>

                {/* Categories Roster list */}
                <div className="border border-stone-800 rounded-xl overflow-hidden bg-stone-900/40">
                  <table className="w-full text-xs font-sans text-left text-stone-300">
                    <thead className="bg-[#121214] text-stone-400 font-bold uppercase tracking-wider border-b border-stone-800 text-[10px]">
                      <tr>
                        <th className="p-3">Category Tag</th>
                        <th className="p-3">Formulated Stock SKU Count</th>
                        <th className="p-3 text-right">Actions Control</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-850">
                      {categories.map((cat) => {
                        const count = products.filter(p => p.category === cat).length;
                        const isEditingThis = editingCatName === cat;

                        return (
                          <tr key={cat} className="hover:bg-stone-900/30 transition-colors">
                            <td className="p-3 whitespace-nowrap">
                              {isEditingThis ? (
                                <div className="flex items-center gap-2">
                                  <input
                                    type="text"
                                    value={renameCatValue}
                                    onChange={(e) => setRenameCatValue(e.target.value)}
                                    className="bg-stone-950 border border-stone-800 rounded px-2 py-1 text-xs text-stone-100 focus:outline-[#BF9B30] font-sans"
                                    autoFocus
                                  />
                                  <button
                                    onClick={async () => {
                                      if (!renameCatValue.trim()) return;
                                      try {
                                        await onEditCategory(cat, renameCatValue.trim());
                                        setEditingCatName(null);
                                      } catch {
                                        alert("Rename timeout error.");
                                      }
                                    }}
                                    className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-[#FAF9F6] rounded text-[10px] uppercase font-bold"
                                  >
                                    Save
                                  </button>
                                  <button
                                    onClick={() => setEditingCatName(null)}
                                    className="px-2.5 py-1 bg-stone-800 hover:bg-stone-700 text-stone-300 rounded text-[10px] uppercase font-bold"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              ) : (
                                <span className="font-bold text-stone-200">{cat}</span>
                              )}
                            </td>
                            <td className="p-3 font-mono text-stone-400">
                              {count} formulations
                            </td>
                            <td className="p-3 text-right space-x-2">
                              {!isEditingThis && (
                                <button
                                  onClick={() => {
                                    setEditingCatName(cat);
                                    setRenameCatValue(cat);
                                  }}
                                  className="px-2.5 py-1 text-[10px] bg-stone-800 hover:text-[#BF9B30] rounded uppercase tracking-wider font-extrabold cursor-pointer text-stone-300"
                                >
                                  Rename
                                </button>
                              )}
                              <button
                                onClick={async () => {
                                  if (count > 0) {
                                    if (!confirm(`Warning: There are ${count} products matched associated to "${cat}". Deleting this category will assign them as "Uncategorized"! Continue deletion?`)) {
                                      return;
                                    }
                                  } else {
                                    if (!confirm(`Permanently delete category "${cat}"?`)) return;
                                  }
                                  try {
                                    await onDeleteCategory(cat);
                                  } catch {
                                    alert("Delete timeout error.");
                                  }
                                }}
                                className="px-2.5 py-1 text-[10px] bg-stone-800 hover:bg-rose-950 text-rose-400 rounded uppercase tracking-wider font-extrabold cursor-pointer transition-colors"
                              >
                                Delete
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* MULTI PRIVILEGED USER REGISTRY FORM */}
            {activeAdminTab === "users_hub" && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-xs uppercase tracking-wider font-extrabold text-[#BF9B30] border-b border-stone-800 pb-3">Staff & User Enroller Manager</h3>
                  <p className="text-stone-400 text-xs mt-1">
                    Manage multi-user accounts. Added handles can simultaneously authenticate and update clinical logs across their devices.
                  </p>
                </div>

                {userMsg && (
                  <p className="p-2 text-xs bg-emerald-950/45 text-emerald-400 border border-emerald-990 rounded font-semibold">
                    {userMsg}
                  </p>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  <form onSubmit={handleEnrollStaffSubmit} className="lg:col-span-5 bg-stone-900 border border-stone-800 p-4 rounded-xl space-y-3.5 text-xs">
                    <h4 className="font-bold text-[#BF9B30] uppercase tracking-wider">Enroll credentials</h4>
                    
                    <div>
                      <label className="block text-[10px] uppercase font-bold text-stone-400 mb-1">Username Alias</label>
                      <input 
                        type="text" 
                        value={newUserName}
                        onChange={(e) => setNewUserName(e.target.value)}
                        className="w-full bg-stone-950 border border-stone-800 rounded p-2 text-stone-200 block"
                        placeholder="e.g. awais_pharmacist"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase font-bold text-stone-400 mb-1">Staff Access Password</label>
                      <input 
                        type="text" 
                        value={newUserPass}
                        onChange={(e) => setNewUserPass(e.target.value)}
                        className="w-full bg-stone-950 border border-stone-800 rounded p-2 text-stone-200 block"
                        placeholder="e.g. securePass123"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase font-bold text-stone-400 mb-1">Account Classification (Role)</label>
                      <select
                        value={newUserType}
                        onChange={(e) => setNewUserType(e.target.value as 'staff' | 'glowing_user')}
                        className="w-full bg-stone-950 border border-stone-800 rounded p-2 text-stone-200 block cursor-pointer"
                      >
                        <option value="staff">Staff Operator / Clinical Admin</option>
                        <option value="glowing_user">Global Glowing User</option>
                      </select>
                    </div>

                    <button 
                      type="submit"
                      className="w-full py-2 bg-[#BF9B30] hover:bg-amber-500 font-bold uppercase text-stone-950 text-xs tracking-wider rounded-lg cursor-pointer"
                    >
                      Authenticate credentials
                    </button>
                  </form>

                  <div className="lg:col-span-7 space-y-2 text-xs">
                    <h4 className="font-bold text-stone-400 uppercase tracking-widest text-left">Currently Enrolled Staff Credentials</h4>
                    <div className="overflow-hidden border border-stone-800 rounded-lg">
                      <table className="w-full text-left font-sans">
                        <thead>
                          <tr className="bg-stone-900 border-b border-stone-800">
                            <th className="p-2.5 text-stone-400 uppercase font-mono text-[9px]">ID Code</th>
                            <th className="p-2.5 text-stone-400 uppercase font-mono text-[9px]">Alias</th>
                            <th className="p-2.5 text-stone-400 uppercase font-mono text-[9px]">Classification</th>
                            <th className="p-2.5 text-stone-400 uppercase font-mono text-[9px] text-right">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-850">
                          <tr>
                            <td className="p-2.5 font-mono text-stone-500">user-master-admin</td>
                            <td className="p-2.5 font-bold text-[#BF9B30]">awira admin</td>
                            <td className="p-2.5">
                              <span className="px-2 py-0.5 bg-amber-950/40 text-amber-400 border border-amber-900 rounded text-[9px] uppercase font-bold">
                                Master Admin
                              </span>
                            </td>
                            <td className="p-2.5 text-right font-medium text-stone-600 italic">System Protected</td>
                          </tr>
                          {users.filter(u => u.username !== "awira admin" && u.username !== "admin").map((u) => (
                            <tr key={u.id} className="hover:bg-stone-900/40">
                              <td className="p-2.5 font-mono text-stone-400">{u.id}</td>
                              <td className="p-2.5 font-bold text-stone-200">{u.username}</td>
                              <td className="p-2.5">
                                <span className={`px-2 py-0.5 border rounded text-[9px] uppercase font-bold ${
                                  u.type === "glowing_user" 
                                    ? "bg-purple-950/40 text-purple-400 border-purple-900" 
                                    : "bg-blue-950/40 text-blue-400 border-blue-900"
                                }`}>
                                  {u.type === "glowing_user" ? "Glowing User" : "Staff/Operator"}
                                </span>
                              </td>
                              <td className="p-2.5 text-right">
                                <button
                                  onClick={async () => {
                                    if (confirm(`Purge profile for staff:${u.username}?`)) {
                                      await onDeleteUser(u.id);
                                      onRefreshData();
                                    }
                                  }}
                                  className="text-stone-500 hover:text-rose-500 p-1 cursor-pointer"
                                >
                                  <Trash2 size={13} />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>

              </div>
            )}

          </div>

        </div>
      ) : (
        
        /* RENDER CUSTOMER SESSION / TRACKING SEARCH HUB */
        <div className="max-w-2xl mx-auto space-y-6">
          
          {/* Tracking Mode Toggles */}
          <div className="flex justify-center gap-2 bg-stone-900/60 p-1 rounded-xl max-w-sm mx-auto border border-stone-800/80 mb-6 font-sans">
            <button
              type="button"
              onClick={() => {
                setTrackingMode("order_id");
                setHasTracked(false);
                setTrackedQuery("");
              }}
              className={`flex-1 py-2 text-[11.5px] font-extrabold uppercase tracking-wider rounded-lg transition-all cursor-pointer ${
                trackingMode === "order_id"
                  ? "bg-[#BF9B30] text-stone-950 shadow"
                  : "text-stone-400 hover:text-stone-200"
              }`}
            >
              Track by Order ID
            </button>
            <button
              type="button"
              onClick={() => {
                setTrackingMode("email_phone");
                setHasTrackedOrderId(false);
                setTrackedOrder(null);
              }}
              className={`flex-1 py-2 text-[11.5px] font-extrabold uppercase tracking-wider rounded-lg transition-all cursor-pointer ${
                trackingMode === "email_phone"
                  ? "bg-[#BF9B30] text-stone-950 shadow"
                  : "text-stone-400 hover:text-stone-200"
              }`}
            >
              Track by Contact
            </button>
          </div>

          {trackingMode === "order_id" ? (
            /* ORDER ID STEPPER TRACKER VIEW */
            !hasTrackedOrderId ? (
              <div className="text-center py-12 space-y-6">
                <div className="w-16 h-16 bg-[#BF9B30]/10 rounded-full flex items-center justify-center mx-auto border border-[#BF9B30]/25">
                  <Clock size={28} className="text-[#BF9B30] animate-pulse" />
                </div>
                <div className="space-y-2">
                  <h2 className="font-serif text-3xl font-extrabold text-stone-100 uppercase tracking-wide">
                    Track via <span className="italic text-[#BF9B30]">Order ID</span>
                  </h2>
                  <p className="text-xs text-stone-400 leading-relaxed max-w-sm mx-auto">
                    Type your unique confirmed Order ID (or select from existing transactions below) to view processing stages, timelines, and shipment tracking on our dermo stepper.
                  </p>
                </div>

                <form onSubmit={handleOrderIdTrackSubmit} className="space-y-3 max-w-md mx-auto">
                  <input 
                    type="text"
                    placeholder="Enter complete Order ID (e.g. order-...) or Order No...."
                    value={orderIdInput}
                    onChange={(e) => setOrderIdInput(e.target.value)}
                    className="w-full bg-stone-900 text-stone-100 text-xs border border-stone-800 p-4 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#BF9B30]/50 text-center font-sans tracking-wide"
                    required
                  />
                  
                  <button 
                    type="submit"
                    className="w-full py-4 bg-[#BF9B30] hover:bg-amber-400 text-stone-950 text-xs font-extrabold uppercase tracking-widest rounded-xl shadow-lg transition-colors cursor-pointer"
                  >
                    Load Progress Tracker
                  </button>
                </form>

                {orders.length > 0 && (
                  <div className="pt-4 border-t border-dashed border-stone-800 text-[10.5px] text-stone-400">
                    💡 <span className="text-stone-500">Quick-paste sample Order IDs to see stepper states:</span>
                    <div className="mt-2 flex flex-wrap gap-2 justify-center">
                      {orders.slice(0, 3).map((o) => (
                        <button 
                          key={o.id}
                          onClick={() => setOrderIdInput(o.orderNumber)}
                          className="px-2.5 py-1 bg-stone-900 border border-stone-800 text-[10px] text-[#BF9B30] font-mono font-bold rounded hover:border-[#BF9B30]/35 transition-colors"
                        >
                          {o.orderNumber} ({o.status})
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              /* PROGRESS STEPPER RESULTS */
              <div className="space-y-6 text-left">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-stone-800 pb-5">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 bg-[#BF9B30] rounded-full animate-ping"></span>
                      <span className="text-[9px] font-bold text-[#BF9B30] uppercase tracking-widest font-mono">Real-time Timeline Streamed</span>
                    </div>
                    <h3 className="font-serif text-xl font-bold text-stone-100 mt-1">Dermo-Lab Formulated Progress</h3>
                    <p className="text-stone-400 text-[11px] font-mono">Reference: {orderIdInput}</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button 
                      onClick={onRefreshData}
                      className="px-3 py-1.5 border border-stone-800 hover:bg-stone-900 rounded text-[10px] font-bold uppercase text-stone-300 flex items-center gap-1"
                    >
                      <RefreshCcw size={10} /> Sync Status
                    </button>
                    <button 
                      onClick={handleClearOrderIdTracker}
                      className="px-3 py-1.5 bg-transparent border border-[#BF9B30]/40 hover:bg-[#BF9B30]/5 text-stone-300 rounded text-[10px] font-bold uppercase transition-colors"
                    >
                      Reset search
                    </button>
                  </div>
                </div>

                {!trackedOrder ? (
                  <div className="py-16 text-center space-y-4">
                    <p className="font-serif italic text-stone-500 text-lg">Order Reference Code not identified.</p>
                    <p className="text-xs text-stone-500 max-w-xs mx-auto">We couldn't locate any records matched to "{orderIdInput}". Please cross-check spelling and spacing elements.</p>
                    <button onClick={handleClearOrderIdTracker} className="px-4 py-2 bg-stone-900 border border-stone-800 text-xs text-stone-300 uppercase rounded hover:text-[#BF9B30]">Retry Another</button>
                  </div>
                ) : (() => {
                  const getStepIndex = (status: Order["status"]): number => {
                    switch (status) {
                      case "Pending": return 0;
                      case "Processing": return 1;
                      case "Shipped": return 2;
                      case "Completed":
                      case "Delivered": return 3;
                      default: return 0;
                    }
                  };

                  const currentStepIdx = getStepIndex(trackedOrder.status);
                  const isCancelled = trackedOrder.status === "Cancelled";

                  const trackingSteps = [
                    { label: "Pending", desc: "Formulation registered", activeIcon: Clock },
                    { label: "Processing", desc: "Scientific dermo-lab synthesis", activeIcon: Sparkles },
                    { label: "Shipped", desc: "Premium courier transit active", activeIcon: MapPin },
                    { label: "Delivered", desc: "Arrived at safe coordinates", activeIcon: Award }
                  ];

                  return (
                    <div className="space-y-6">
                      
                      {/* STEPPER COMPONENT */}
                      <div className="bg-stone-900/60 border border-stone-800/80 p-6 rounded-2xl space-y-6">
                        <div className="flex justify-between items-center pb-2 border-b border-stone-850">
                          <div>
                            <span className="text-[10px] text-stone-500 uppercase font-bold tracking-widest block">Active Progress Code</span>
                            <span className="font-mono text-sm font-extrabold text-[#BF9B30]">{trackedOrder.orderNumber}</span>
                          </div>
                          
                          <span className={`px-3 py-1 rounded-full text-[9px] uppercase font-mono font-bold tracking-wider border ${
                            isCancelled ? "bg-rose-950/40 text-rose-400 border-rose-900" :
                            currentStepIdx === 3 ? "bg-emerald-950/40 text-emerald-400 border-emerald-900" :
                            "bg-amber-950/40 text-amber-555 border-amber-900 animate-pulse"
                          }`}>
                            Current Status: {isCancelled ? "Cancelled" : trackedOrder.status === "Completed" ? "Delivered" : trackedOrder.status}
                          </span>
                        </div>

                        {/* STEPPER VISUAL MATRIX */}
                        <div className="relative py-4 grid grid-cols-1 md:grid-cols-4 gap-6 items-start font-sans">
                          {/* Decorative Horizontal Line connector on desktop */}
                          <div className="hidden md:block absolute top-[28px] left-[12.5%] right-[12.5%] h-0.5 bg-stone-800 -z-0">
                            <div 
                              className="h-full bg-gradient-to-r from-[#BF9B30] to-[#DFBF5F] transition-all duration-500" 
                              style={{ width: isCancelled ? "0%" : `${(currentStepIdx / 3) * 100}%` }}
                            />
                          </div>

                          {trackingSteps.map((step, idx) => {
                            const StepIcon = step.activeIcon;
                            const isCompleted = !isCancelled && idx < currentStepIdx;
                            const isActive = !isCancelled && idx === currentStepIdx;

                            return (
                              <div key={idx} className="flex md:flex-col items-center md:items-center gap-4 md:text-center z-10">
                                {/* Circle Bubble */}
                                <div className={`w-10 h-10 rounded-full flex items-center justify-center border transition-all duration-500 ${
                                  isCompleted ? "bg-[#BF9B30] border-[#BF9B30] text-stone-950 shadow-lg shadow-[#BF9B35]/20" :
                                  isActive ? "bg-stone-950 border-[#BF9B30] text-[#BF9B30] ring-4 ring-[#BF9B30]/20 animate-pulse" :
                                  "bg-stone-900/90 border-stone-800 text-stone-500"
                                }`}>
                                  {isCompleted ? <CheckCircle2 size={16} /> : <StepIcon size={16} />}
                                </div>

                                {/* Text Label */}
                                <div className="text-left md:text-center space-y-0.5">
                                  <p className={`text-xs font-bold uppercase tracking-wide ${isActive ? "text-[#BF9B30]" : isCompleted ? "text-stone-200" : "text-stone-500"}`}>
                                    {step.label}
                                  </p>
                                  <p className="text-[10px] text-stone-500 leading-normal max-w-[140px] mx-auto">
                                    {step.desc}
                                  </p>
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        {isCancelled && (
                          <div className="bg-rose-950/20 text-rose-400 p-3.5 rounded-xl border border-rose-900/40 text-xs flex items-center gap-2">
                            <AlertTriangle size={15} />
                            <span>This order formulated request was aborted or cancelled. Feel free to contact the dermo operators for complete resolution.</span>
                          </div>
                        )}
                      </div>

                      {/* ORDER DETAILS PANEL */}
                      <div className="bg-stone-900/35 border border-stone-800/80 p-5 rounded-2xl space-y-4">
                        <div className="flex justify-between items-center border-b border-stone-800 pb-2.5">
                          <h4 className="text-xs uppercase tracking-wider font-extrabold text-stone-300">Formulated Recipe Details</h4>
                          <span className="text-[10px] text-stone-500 font-mono">Date placed: {trackedOrder.date}</span>
                        </div>

                        <div className="space-y-1.5 text-stone-300 text-xs font-sans">
                          {trackedOrder.items.map((it, i) => (
                            <div key={i} className="flex justify-between py-0.5 border-b border-stone-850/40">
                              <span>• {it.productName} <strong className="text-[#BF9B30]">x{it.quantity}</strong></span>
                              <span className="font-mono text-stone-400">Rs {it.price * it.quantity}</span>
                            </div>
                          ))}
                          <div className="flex justify-between border-t border-stone-800 pt-3 font-bold">
                            <span className="text-stone-400">Total Billed Amt:</span>
                            <span className="text-[#BF9B30] font-mono font-extrabold text-sm">Rs {trackedOrder.totalAmount}</span>
                          </div>
                        </div>

                        <div className="bg-stone-950 p-4 rounded-xl text-[11px] text-stone-400 border border-stone-800 grid grid-cols-1 md:grid-cols-2 gap-3">
                          <div>
                            <p className="text-[9.5px] uppercase font-mono text-stone-500 tracking-wider">Recipient Name</p>
                            <p className="font-bold text-stone-200">{trackedOrder.customerName}</p>
                          </div>
                          <div>
                            <p className="text-[9.5px] uppercase font-mono text-stone-500 tracking-wider">Hotline Reference</p>
                            <p className="font-mono text-stone-300">{trackedOrder.phone}</p>
                          </div>
                          <div>
                            <p className="text-[9.5px] uppercase font-mono text-stone-500 tracking-wider">Email Address</p>
                            <p className="text-stone-300">{trackedOrder.email}</p>
                          </div>
                          <div>
                            <p className="text-[9.5px] uppercase font-mono text-stone-500 tracking-wider">Delivery coordinates</p>
                            <p className="line-clamp-1 text-stone-300">{trackedOrder.address} {trackedOrder.postalCode ? `(${trackedOrder.postalCode})` : ""}</p>
                          </div>
                        </div>

                        <div className="pt-2 flex flex-wrap gap-4 items-center">
                          <button
                            onClick={() => {
                              setSelectedOrder(trackedOrder);
                              setIsEmailViewOpen(true);
                            }}
                            className="text-[#BF9B30] text-[10.5px] font-extrabold uppercase tracking-wider flex items-center gap-1.5 hover:underline cursor-pointer"
                          >
                            <FileText size={13} /> View electronic receipt
                          </button>

                          <button
                            onClick={() => {
                              setSelectedOrder(trackedOrder);
                              setShowInvoiceModal(true);
                            }}
                            className="text-[#BF9B30] text-[10.5px] font-extrabold uppercase tracking-wider flex items-center gap-1.5 hover:underline cursor-pointer"
                          >
                            <Printer size={13} /> Direct print invoice
                          </button>
                        </div>
                      </div>

                    </div>
                  );
                })()}
              </div>
            )
          ) : (
            /* EXISTING REGISTERED CONTACT HISTORY TRACKER VIEW */
            !hasTracked ? (
              <div className="text-center py-12 space-y-6">
                <div className="w-16 h-16 bg-[#BF9B30]/10 rounded-full flex items-center justify-center mx-auto border border-[#BF9B30]/25">
                  <Clock size={28} className="text-[#BF9B30] animate-pulse" />
                </div>
                <div className="space-y-2">
                  <h2 className="font-serif text-3xl font-extrabold text-stone-100 uppercase tracking-wide">
                    Track via <span className="italic text-[#BF9B30]">Contact Details</span>
                  </h2>
                  <p className="text-xs text-stone-400 leading-relaxed max-w-sm mx-auto">
                    To protect client transaction details and preserve data privacy, enter your registered Email or mobile Hotline number to load all order histories mapped to your identity.
                  </p>
                </div>

                <form onSubmit={handleTrackSubmit} className="space-y-3 max-w-md mx-auto">
                  <input 
                    type="text"
                    placeholder="Enter order Email reference or Hotline number..."
                    value={trackerInput}
                    onChange={(e) => setTrackerInput(e.target.value)}
                    className="w-full bg-stone-900 text-stone-100 text-xs border border-stone-800 p-4 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#BF9B30]/50 text-center font-sans"
                    required
                  />
                  
                  <button 
                    type="submit"
                    className="w-full py-4 bg-[#BF9B30] hover:bg-amber-400 text-stone-950 text-xs font-extrabold uppercase tracking-widest rounded-xl shadow-lg transition-colors cursor-pointer"
                  >
                    Verify Active Dispatches
                  </button>
                </form>

                <div className="pt-4 border-t border-dashed border-stone-800 text-[10px] text-stone-500">
                  💡 Simulation suggestion: checkout an order first, or verify track via index <strong className="text-[#BF9B30] font-mono">helloworld786525@gmail.com</strong>
                </div>
              </div>
            ) : (
              <div className="space-y-6 text-left">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-stone-800 pb-5">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></span>
                      <span className="text-[9px] font-bold text-[#BF9B30] uppercase tracking-widest font-mono">Verified Session Portal</span>
                    </div>
                    <h3 className="font-serif text-xl font-bold text-stone-100 mt-1">My Formulated Skincare Shipments</h3>
                    <p className="text-stone-400 text-[11px] font-mono">Filter query: {trackedQuery}</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button 
                      onClick={onRefreshData}
                      className="px-3 py-1.5 border border-stone-800 hover:bg-stone-900 rounded text-[10px] font-bold uppercase text-stone-300 flex items-center gap-1"
                    >
                      <RefreshCcw size={10} /> Sync Logs
                    </button>
                    <button 
                      onClick={handleClearTracker}
                      className="px-3 py-1.5 bg-transparent border border-rose-900 hover:bg-rose-950/20 text-rose-500 rounded text-[10px] font-bold uppercase cursor-pointer"
                    >
                      Exit tracker
                    </button>
                  </div>
                </div>

                {filteredUserOrders.length === 0 ? (
                  <div className="py-16 text-center space-y-4">
                    <p className="font-serif italic text-stone-500 text-lg">No clinical orders linked to this session.</p>
                    <p className="text-xs text-stone-500 max-w-xs mx-auto">We couldn't locate any items registered to "{trackedQuery}". Check your confirmation details or verify spelling variables.</p>
                    <button onClick={handleClearTracker} className="px-4 py-2 bg-stone-900 border border-stone-800 text-xs text-stone-300 uppercase rounded hover:text-[#BF9B30]">Search other</button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {filteredUserOrders.map((o) => {
                      const getStepIndex = (status: Order["status"]): number => {
                        switch (status) {
                          case "Pending": return 0;
                          case "Processing": return 1;
                          case "Shipped": return 2;
                          case "Completed":
                          case "Delivered": return 3;
                          default: return 0;
                        }
                      };

                      const stepIdx = getStepIndex(o.status);

                      return (
                        <div key={o.id} className="p-4 bg-stone-900/70 border border-stone-800 rounded-2xl flex flex-col justify-between hover:border-[#BF9B30]/30 transition-all text-xs font-sans">
                          <div className="space-y-4">
                            <div className="flex justify-between items-start border-b border-stone-800 pb-2.5">
                              <div>
                                <span className="font-mono text-xs font-extrabold text-[#BF9B30] block">{o.orderNumber}</span>
                                <span className="text-[10px] text-stone-500 block">Dispatch Scheduled: 6 June 2026</span>
                              </div>
                              <span className={`px-2 py-0.5 rounded-full text-[8.5px] font-bold uppercase tracking-wide border ${
                                o.status === "Completed" || o.status === "Delivered" ? "bg-emerald-900/30 text-emerald-400 border-emerald-800" :
                                o.status === "Cancelled" ? "bg-rose-950/30 text-rose-400 border-rose-900" :
                                "bg-amber-950/30 text-amber-550 border-amber-950 animate-pulse"
                              }`}>
                                {o.status === "Completed" ? "Delivered" : o.status}
                              </span>
                            </div>

                            <div className="space-y-1.5 text-stone-300">
                              <p className="text-[10px] text-stone-500 uppercase tracking-widest font-bold">Sku elements:</p>
                              <div className="space-y-0.5 leading-relaxed font-sans">
                                {o.items.map((it, i) => (
                                  <div key={i} className="flex justify-between">
                                    <span>• {it.productName} <strong>(x{it.quantity})</strong></span>
                                    <span className="font-mono text-stone-400">Rs {it.price * it.quantity}</span>
                                  </div>
                                ))}
                              </div>
                              <div className="flex justify-between border-t border-stone-800 pt-1.5 font-bold">
                                <span>Billed checkout total:</span>
                                <span>Rs {o.totalAmount}</span>
                              </div>
                            </div>

                            {/* MINI STEPPER TIMELINE ACCENT */}
                            <div className="pt-2 border-t border-stone-850">
                              <div className="flex items-center justify-between text-[10px] text-stone-400 mb-1">
                                <span>Transit status:</span>
                                <span className="text-[#BF9B30] tracking-wide uppercase font-mono">{o.status === "Completed" ? "Delivered" : o.status}</span>
                              </div>
                              <div className="grid grid-cols-4 gap-1 h-1.5 rounded bg-stone-950 overflow-hidden">
                                <div className={`h-full ${stepIdx >= 0 ? "bg-[#BF9B30]" : "bg-stone-800"}`}></div>
                                <div className={`h-full ${stepIdx >= 1 ? "bg-[#BF9B30]" : "bg-stone-800"}`}></div>
                                <div className={`h-full ${stepIdx >= 2 ? "bg-[#BF9B30]" : "bg-stone-800"}`}></div>
                                <div className={`h-full ${stepIdx >= 3 ? "bg-[#BF9B30]" : "bg-stone-800"}`}></div>
                              </div>
                            </div>

                            <div className="bg-stone-950 p-3 rounded-lg text-[10.5px] text-stone-400 border border-stone-800 space-y-1">
                              <p><strong>Billed:</strong> {o.customerName}</p>
                              <p><strong>Hotline:</strong> {o.phone}</p>
                              <p><strong>Email:</strong> {o.email}</p>
                              <p className="line-clamp-1"><strong>Address:</strong> {o.address}</p>
                              {o.postalCode && <p><strong>Postal Code:</strong> <span className="font-mono text-stone-300">{o.postalCode}</span></p>}
                            </div>
                          </div>

                          <div className="mt-4 pt-3 border-t border-stone-850 flex flex-wrap justify-between items-center gap-4">
                            <div className="flex flex-wrap gap-4">
                              <button
                                onClick={() => {
                                  setSelectedOrder(o);
                                  setIsEmailViewOpen(true);
                                }}
                                className="text-[#BF9B30] text-[10px] font-extrabold uppercase tracking-wider flex items-center gap-1 hover:underline cursor-pointer"
                              >
                                <FileText size={12} /> View confirmation receipt
                              </button>

                              <button
                                onClick={() => {
                                  setSelectedOrder(o);
                                  setShowInvoiceModal(true);
                                }}
                                className="text-[#BF9B30] text-[10px] font-extrabold uppercase tracking-wider flex items-center gap-1 hover:underline cursor-pointer font-sans"
                              >
                                <Printer size={12} /> Direct print invoice
                              </button>
                            </div>

                            {o.status === "Pending" && (
                              <div className="flex gap-2">
                                <button
                                  onClick={() => handleTriggerEdit(o)}
                                  className="px-2 py-1 bg-stone-800 text-stone-300 rounded border border-stone-700 hover:text-[#BF9B30] text-[9.5px] font-extrabold uppercase cursor-pointer"
                                >
                                  Edit
                                </button>
                                <button
                                  onClick={async () => {
                                    if (confirm("Request cancellation of this pending shipment?")) {
                                      await onCancelOrder(o.id);
                                      onRefreshData();
                                    }
                                  }}
                                  className="px-2 py-1 bg-rose-950/20 text-rose-400 hover:bg-rose-900 border border-rose-900 rounded text-[9.5px] font-extrabold uppercase cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </div>
                            )}
                          </div>

                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )
          )}

        </div>
      )}

      {/* ADMIN SECURE LOGIN SUBMISSION FOOTER BOX */}
      {!isLogged && (
        <div id="admin-login-form" className="border-t border-stone-850 pt-12 max-w-sm mx-auto space-y-4">
          <div className="text-center space-y-1">
            <h4 className="font-serif text-sm font-bold uppercase tracking-wide text-[#BF9B30]">Clinical Staff Login Portal</h4>
            <p className="text-[10.5px] text-stone-500">Authorized personnel credentials required.</p>
          </div>

          {authError && (
            <p className="p-2.5 bg-rose-950/30 text-rose-500 border border-rose-900 rounded text-[10.5px] font-semibold text-center font-sans">
              {authError}
            </p>
          )}

          <form onSubmit={handleLoginSubmit} className="space-y-3 t-xs">
            <input 
              type="text"
              value={usernameInput}
              onChange={(e) => setUsernameInput(e.target.value)}
              placeholder="Username alias"
              className="w-full bg-stone-900 text-xs border border-stone-850 p-2.5 rounded focus:outline-[#BF9B30] text-center"
              required
            />
            <input 
              type="password"
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
              placeholder="Staff passcode key"
              className="w-full bg-stone-900 text-xs border border-stone-850 p-2.5 rounded focus:outline-[#BF9B30] text-center"
              required
            />
            <button 
              type="submit"
              className="w-full py-2.5 bg-stone-800 text-stone-100 uppercase text-xs font-bold font-sans hover:bg-[#BF9B30] hover:text-stone-950 tracking-widest rounded-lg cursor-pointer transition-colors"
            >
              Verify Credentials
            </button>
          </form>
        </div>
      )}

      {/* MODAL 1: VIEW AUTO-EMAIL CONFIRMATION */}
      {isEmailViewOpen && selectedOrder && (
        <div className="fixed inset-0 bg-stone-950/80 backdrop-blur-xs z-55 flex items-center justify-center p-4">
          <div className="bg-[#121214] border border-stone-800 w-full max-w-xl rounded-2xl p-6 text-left max-h-[85vh] overflow-y-auto space-y-4">
            <div className="flex justify-between items-center border-b border-stone-800 pb-3">
              <div>
                <h3 className="font-serif text-sm font-extrabold uppercase tracking-wide text-[#BF9B30]">Email receipt transmission details</h3>
                <p className="text-[9.5px] text-stone-500 font-mono">Instant delivery verified to: {selectedOrder.email}</p>
              </div>
              <button 
                onClick={() => {
                  setIsEmailViewOpen(false);
                  setSelectedOrder(null);
                }}
                className="p-1 rounded bg-stone-900 text-stone-400 hover:text-stone-200"
              >
                <X size={15} />
              </button>
            </div>

            <p className="text-[11px] text-stone-400 leading-relaxed font-sans mt-1">
              This automated receipt was successfully transmitted in background SMTP streams immediately upon order placement:
            </p>

            <div className="border border-stone-800 bg-white text-stone-950 rounded-xl overflow-hidden max-h-[45vh] overflow-y-auto">
              <div dangerouslySetInnerHTML={{ __html: selectedOrder.autoEmailContent || "" }} />
            </div>
          </div>
        </div>
      )}

      {/* EDIT RECIPIENT DELIVERY VARIABLES MODAL */}
      {isEditingOpen && selectedOrder && (
        <div className="fixed inset-0 bg-stone-950/80 backdrop-blur-xs z-55 flex items-center justify-center p-4">
          <div className="bg-[#121214] border border-stone-800 w-full max-w-md rounded-2xl p-6 text-left space-y-4 text-xs font-sans">
            <div className="flex justify-between items-center border-b border-stone-800 pb-3">
              <h3 className="font-serif font-extrabold text-[#BF9B30] uppercase tracking-wide">Update dispatch parameters</h3>
              <button 
                onClick={() => {
                  setIsEditingOpen(false);
                  setSelectedOrder(null);
                }}
                className="p-1 rounded bg-stone-900 text-stone-400"
              >
                <X size={15} />
              </button>
            </div>

            {editError && <div className="p-2 text-rose-500 text-xs bg-rose-955/30 border border-rose-900 rounded">{editError}</div>}
            {editSuccess && <div className="p-2 text-emerald-500 text-xs bg-emerald-955/30 border border-emerald-900 rounded">{editSuccess}</div>}

            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] uppercase font-bold text-stone-400 mb-1">Customer Name</label>
                <input 
                  type="text" 
                  value={editOrderName}
                  onChange={(e) => setEditOrderName(e.target.value)}
                  className="w-full bg-stone-900 border border-stone-800 text-stone-100 rounded p-2.5 focus:outline-[#BF9B30]"
                  required
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase font-bold text-stone-400 mb-1">Email Coordinates</label>
                <input 
                  type="email" 
                  value={editOrderEmail}
                  onChange={(e) => setEditOrderEmail(e.target.value)}
                  className="w-full bg-stone-900 border border-stone-800 text-stone-100 rounded p-2.5 focus:outline-[#BF9B30]"
                  required
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase font-bold text-stone-400 mb-1">Phone Contact</label>
                <input 
                  type="text" 
                  value={editOrderPhone}
                  onChange={(e) => setEditOrderPhone(e.target.value)}
                  className="w-full bg-stone-900 border border-stone-800 text-stone-100 rounded p-2.5 focus:outline-[#BF9B30]"
                  required
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase font-bold text-stone-400 mb-1">Residential Address</label>
                <textarea 
                  value={editOrderAddress}
                  onChange={(e) => setEditOrderAddress(e.target.value)}
                  rows={2}
                  className="w-full bg-stone-900 border border-stone-800 text-stone-100 rounded p-2.5 focus:outline-[#BF9B30] resize-none"
                  required
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase font-bold text-stone-400 mb-1">Postal / Zip Code</label>
                <input 
                  type="text" 
                  value={editOrderPostal}
                  onChange={(e) => setEditOrderPostal(e.target.value)}
                  className="w-full bg-stone-900 border border-stone-800 text-stone-100 rounded p-2.5 focus:outline-[#BF9B30] text-xs"
                  placeholder="e.g. 54000"
                />
              </div>

              <div className="flex gap-2">
                <button 
                  type="submit"
                  className="px-5 py-2.5 bg-[#BF9B30] text-stone-950 font-extrabold uppercase rounded-lg hover:bg-amber-500 cursor-pointer"
                >
                  Save alterations
                </button>
                <button 
                  type="button"
                  onClick={() => setIsEditingOpen(false)}
                  className="px-5 py-2.5 bg-stone-800 text-stone-300 rounded hover:text-stone-100 cursor-pointer"
                >
                  Exit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: COMPREHENSIVE INVOICE PRINT DISPLAY DIALOG */}
      {showInvoiceModal && selectedOrder && (
        <div className="fixed inset-0 bg-[#000000]/80 backdrop-blur-xs z-55 flex items-center justify-center p-4">
          <div className="print-container bg-white text-stone-950 w-full max-w-2xl rounded-2xl p-6 md:p-10 text-left border border-stone-200 max-h-[90vh] overflow-y-auto shadow-2xl space-y-6">
            
            {/* Action Bar (Hid in print) */}
            <div className="no-print flex justify-end gap-3 border-b border-stone-100 pb-4">
              <button
                onClick={() => window.print()}
                className="flex items-center gap-1.5 px-4 py-2 bg-[#BF9B30] text-[#FAF9F6] text-xs font-bold uppercase tracking-wider rounded shadow hover:bg-amber-600 font-sans cursor-pointer"
              >
                <Printer size={15} /> Print proper Invoice
              </button>
              <button
                onClick={() => {
                  setShowInvoiceModal(false);
                  setSelectedOrder(null);
                }}
                className="flex items-center gap-1 bg-stone-100 text-stone-700 text-xs font-bold uppercase tracking-wider rounded px-4 py-2 hover:bg-stone-200 font-sans cursor-pointer"
              >
                <X size={15} /> Exit
              </button>
            </div>

            {/* REAL PRINT OUT DESIGN (AWiRA high standard brand) */}
            <div className="space-y-6 text-stone-950">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b-2 border-[#BF9B30] pb-5 gap-4">
                <div>
                  <h1 className="font-serif text-3xl font-extrabold uppercase tracking-[6px] text-stone-900">
                    AWiRA
                  </h1>
                  <span className="font-sans text-[10px] tracking-[2.5px] uppercase font-bold text-stone-500 block mt-0.5">
                    Cosmetics & Active Skincare
                  </span>
                </div>
                <div className="sm:text-right font-sans text-xs text-stone-600 space-y-1">
                  <p className="font-bold uppercase tracking-wider text-stone-800 text-sm">Receipt & Invoice</p>
                  <p>Date: <strong className="font-mono text-stone-900">June 6, 2026</strong></p>
                  <p>Order ID: <strong className="font-mono text-stone-900">{selectedOrder.orderNumber}</strong></p>
                </div>
              </div>

              {/* Customers Profile */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 bg-stone-50 p-4 rounded-xl border border-stone-100 font-sans text-xs">
                <div className="space-y-1.5 text-left">
                  <p className="text-[10px] font-bold uppercase text-stone-400 tracking-wider">Billed Recipient:</p>
                  <p className="font-extrabold text-sm text-stone-900">{selectedOrder.customerName}</p>
                  <p className="text-stone-600">{selectedOrder.email}</p>
                  <p className="text-stone-600">Contact: {selectedOrder.phone}</p>
                </div>
                <div className="space-y-1.5 text-left">
                  <p className="text-[10px] font-bold uppercase text-stone-400 tracking-wider">Delivery Destination:</p>
                  <p className="text-stone-700 leading-relaxed font-sans">{selectedOrder.address}</p>
                  {selectedOrder.nearbyPlace && (
                    <p className="text-stone-600">Landmark: <strong className="text-stone-900">{selectedOrder.nearbyPlace}</strong></p>
                  )}
                  {selectedOrder.postalCode && (
                    <p className="text-stone-600 mt-1">Postal Code: <strong className="font-mono text-stone-900">{selectedOrder.postalCode}</strong></p>
                  )}
                </div>
              </div>

              {/* Items List Table */}
              <div className="font-sans text-xs">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-stone-300 font-bold uppercase text-[10px] text-stone-500">
                      <th className="py-2.5">SKU Active Treatment Product</th>
                      <th className="py-2.5 text-center">Qty</th>
                      <th className="py-2.5 text-right">Unit Net Price</th>
                      <th className="py-2.5 text-right">Sum Sub-Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {selectedOrder.items.map((item, idx) => (
                      <tr key={idx} className="font-sans text-xs">
                        <td className="py-3 font-semibold text-stone-800">{item.productName}</td>
                        <td className="py-3 text-center font-mono font-bold text-stone-900">{item.quantity}</td>
                        <td className="py-3 text-right font-mono text-stone-700">Rs {item.price}</td>
                        <td className="py-3 text-right font-mono font-bold text-stone-950">
                          Rs {item.price * item.quantity}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Totals */}
              <div className="border-t-2 border-stone-200 pt-4 flex flex-col items-end space-y-2 font-sans text-xs">
                <div className="flex justify-between w-48 font-semibold">
                  <span>Sub-Total sum:</span>
                  <span className="font-mono">Rs {selectedOrder.totalAmount - (selectedOrder.deliveryCharges || 0)}</span>
                </div>
                <div className="flex justify-between w-48 font-semibold text-stone-500">
                  <span>Delivery Surcharge:</span>
                  <span className="font-mono text-[#BF9B30]">
                    {selectedOrder.deliveryCharges === 0 || !selectedOrder.deliveryCharges
                      ? "Free Delivery"
                      : `Rs ${selectedOrder.deliveryCharges}`}
                  </span>
                </div>
                <div className="flex justify-between w-48 border-t border-stone-200 pt-2 font-extrabold text-[#BF9B30] text-sm">
                  <span>Grand Total Bill:</span>
                  <span className="font-mono text-stone-950">Rs {selectedOrder.totalAmount}</span>
                </div>
              </div>

              {/* Business Footer signature */}
              <div className="text-center pt-8 border-t border-stone-100 text-[10px] text-stone-400 space-y-1 italic">
                <p>Designed under continuous professional quality oversight of Awais Aslam – June 6, 2026.</p>
                <p>Support WhatsApp: <strong>03704613242</strong> | Email: <strong>awaisaslam2583@gmail.com</strong></p>
                <p className="font-serif text-[#BF9B30] tracking-wider uppercase text-[11px] font-extrabold mt-2 text-center">
                  ✦ Thank you for choosing international dermatological excellence! ✦
                </p>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
