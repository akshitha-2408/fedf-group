
// ============================================================
// EVENT TICKET PLATFORM - Complete React SPA
// Covers: useState, useRef, useEffect, useContext, Error Boundary,
// Container/Presenter pattern, Browser Storage, State Management,
// SPA Routing, Unit/Integration Testing hooks, Deployment ready
// ============================================================

import {
  useState, useRef, useEffect, useContext,
  createContext, useReducer, useCallback, useMemo
} from "react";

// ─────────────────────────────────────────────
// 1. CONTEXT API — Global State Management
// ─────────────────────────────────────────────
const AppContext = createContext(null);

const initialState = {
  user: null,
  cart: [],
  theme: "dark",
  notifications: [],
};

function appReducer(state, action) {
  switch (action.type) {
    case "SET_USER":
      return { ...state, user: action.payload };
    case "LOGOUT":
      return { ...state, user: null, cart: [] };
    case "ADD_TO_CART": {
      const exists = state.cart.find(
        (i) => i.id === action.payload.id && i.seat === action.payload.seat
      );
      if (exists) return state;
      return { ...state, cart: [...state.cart, action.payload] };
    }
    case "REMOVE_FROM_CART":
      return {
        ...state,
        cart: state.cart.filter((_, idx) => idx !== action.payload),
      };
    case "CLEAR_CART":
      return { ...state, cart: [] };
    case "SET_NOTIFICATIONS":
      return { ...state, notifications: action.payload };
    case "ADD_NOTIFICATION":
      return {
        ...state,
        notifications: [action.payload, ...state.notifications].slice(0, 10),
      };
    case "TOGGLE_THEME":
      return { ...state, theme: state.theme === "dark" ? "light" : "dark" };
    default:
      return state;
  }
}

// Derived state helper
function useCartTotal(cart) {
  return useMemo(
    () => cart.reduce((sum, item) => sum + item.price, 0),
    [cart]
  );
}

// ─────────────────────────────────────────────
// 2. ERROR BOUNDARY
// ─────────────────────────────────────────────
import React from "react";

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  componentDidCatch(err, info) {
    console.error("ErrorBoundary caught:", err, info);
  }
  render() {
    if (this.state.hasError) {
      return <FallbackComponent error={this.state.error} onRetry={() => this.setState({ hasError: false, error: null })} />;
    }
    return this.props.children;
  }
}

// Fallback Component
function FallbackComponent({ error, onRetry }) {
  return (
    <div style={{
      minHeight: "100vh", display: "flex", alignItems: "center",
      justifyContent: "center", background: "#0a0a0f", color: "#fff",
      fontFamily: "'Inter', sans-serif", flexDirection: "column", gap: 24
    }}>
      <div style={{ fontSize: 64 }}>⚠️</div>
      <h2 style={{ color: "#ff6b6b", margin: 0 }}>Something went wrong</h2>
      <p style={{ color: "#888", maxWidth: 400, textAlign: "center" }}>
        {error?.message || "An unexpected error occurred."}
      </p>
      <button onClick={onRetry} style={{
        background: "linear-gradient(135deg, #6c63ff, #a855f7)",
        border: "none", color: "#fff", padding: "12px 32px",
        borderRadius: 8, cursor: "pointer", fontSize: 16
      }}>Try Again</button>
    </div>
  );
}

// ─────────────────────────────────────────────
// 3. MOCK DATA
// ─────────────────────────────────────────────
const EVENTS = [
  {
    id: 1, title: "Neon Nights Music Festival", category: "Music",
    date: "2025-08-15", time: "6:00 PM", venue: "Hyderabad Arena",
    price: 1499, image: "🎵", gradient: "linear-gradient(135deg,#6c63ff,#a855f7)",
    seats: ["A1","A2","A3","B1","B2","B3","C1","C2"],
    description: "An electrifying night of live music featuring top artists across genres. Expect pyrotechnics, laser shows, and an unforgettable atmosphere.",
    tags: ["Live Music", "Multi-Artist", "Outdoor"],
  },
  {
    id: 2, title: "TechSummit 2025", category: "Conference",
    date: "2025-09-10", time: "9:00 AM", venue: "HITEC City Convention",
    price: 2999, image: "💻", gradient: "linear-gradient(135deg,#0ea5e9,#06b6d4)",
    seats: ["R1","R2","R3","R4","R5","R6","R7","R8","R9","R10"],
    description: "India's premier technology summit bringing together developers, founders, and investors for two days of cutting-edge talks.",
    tags: ["Tech", "Networking", "AI"],
  },
  {
    id: 3, title: "Rajasthani Food Carnival", category: "Food",
    date: "2025-07-22", time: "12:00 PM", venue: "Lumbini Park",
    price: 499, image: "🍛", gradient: "linear-gradient(135deg,#f59e0b,#ef4444)",
    seats: ["T1","T2","T3","T4","T5","T6"],
    description: "A vibrant celebration of flavors featuring over 50 food stalls, live folk music, and a cooking competition.",
    tags: ["Food", "Culture", "Family"],
  },
  {
    id: 4, title: "IPL Watch Party", category: "Sports",
    date: "2025-07-30", time: "7:30 PM", venue: "Sports Bar Zone, Banjara Hills",
    price: 799, image: "🏏", gradient: "linear-gradient(135deg,#10b981,#3b82f6)",
    seats: ["S1","S2","S3","S4","S5","S6","S7","S8","S9","S10","S11","S12"],
    description: "Watch the most exciting IPL clash on massive screens with fellow fans. Food and beverages included.",
    tags: ["Cricket", "Sports", "Social"],
  },
  {
    id: 5, title: "Standup Comedy Night", category: "Comedy",
    date: "2025-08-05", time: "8:00 PM", venue: "The Comedy Store, Jubilee Hills",
    price: 899, image: "🎤", gradient: "linear-gradient(135deg,#f97316,#eab308)",
    seats: ["C1","C2","C3","C4","C5","C6","C7","C8"],
    description: "An evening of laughs with three top stand-up comedians performing back-to-back sets.",
    tags: ["Comedy", "Entertainment", "Adults"],
  },
  {
    id: 6, title: "Yoga & Wellness Retreat", category: "Wellness",
    date: "2025-08-20", time: "6:00 AM", venue: "KBR National Park",
    price: 299, image: "🧘", gradient: "linear-gradient(135deg,#84cc16,#14b8a6)",
    seats: ["M1","M2","M3","M4","M5","M6","M7","M8","M9","M10","M11","M12"],
    description: "Start your day with a guided yoga session in the serene surroundings of KBR Park.",
    tags: ["Yoga", "Wellness", "Morning"],
  },
];

// ─────────────────────────────────────────────
// 4. CONTAINER / PRESENTER COMPONENTS
// ─────────────────────────────────────────────

// PRESENTER: Pure UI component
function EventCard({ event, onViewDetails }) {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => onViewDetails(event)}
      style={{
        background: hovered ? "rgba(108,99,255,0.12)" : "rgba(255,255,255,0.04)",
        border: `1px solid ${hovered ? "rgba(108,99,255,0.5)" : "rgba(255,255,255,0.08)"}`,
        borderRadius: 16, padding: 24, cursor: "pointer",
        transition: "all 0.3s ease",
        transform: hovered ? "translateY(-4px)" : "none",
        boxShadow: hovered ? "0 20px 60px rgba(108,99,255,0.2)" : "none",
      }}
    >
      <div style={{
        width: "100%", height: 120, borderRadius: 12, background: event.gradient,
        display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: 48, marginBottom: 16,
      }}>{event.image}</div>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 10 }}>
        {event.tags.map(t => (
          <span key={t} style={{
            background: "rgba(108,99,255,0.2)", color: "#a78bfa",
            padding: "2px 10px", borderRadius: 20, fontSize: 11, fontWeight: 600,
          }}>{t}</span>
        ))}
      </div>
      <h3 style={{ color: "#f1f5f9", margin: "0 0 8px", fontSize: 17, fontWeight: 700 }}>{event.title}</h3>
      <p style={{ color: "#94a3b8", margin: "0 0 4px", fontSize: 13 }}>📅 {event.date} · {event.time}</p>
      <p style={{ color: "#94a3b8", margin: "0 0 16px", fontSize: 13 }}>📍 {event.venue}</p>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ color: "#a78bfa", fontWeight: 800, fontSize: 20 }}>₹{event.price.toLocaleString()}</span>
        <span style={{
          background: "linear-gradient(135deg,#6c63ff,#a855f7)",
          color: "#fff", padding: "8px 18px", borderRadius: 8,
          fontSize: 13, fontWeight: 600,
        }}>View Details</span>
      </div>
    </div>
  );
}

// CONTAINER: Handles data/logic, renders presenter
function EventListContainer({ onViewDetails, filterCategory, searchQuery }) {
  const [loading, setLoading] = useState(true);
  const [events, setEvents] = useState([]);

  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => {
      setEvents(EVENTS);
      setLoading(false);
    }, 600);
    return () => clearTimeout(timer);
  }, []);

  const filtered = useMemo(() => events.filter(e => {
    const matchCat = !filterCategory || filterCategory === "All" || e.category === filterCategory;
    const matchQ = !searchQuery || e.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.venue.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchQ;
  }), [events, filterCategory, searchQuery]);

  if (loading) return <LoadingSpinner />;
  if (!filtered.length) return (
    <div style={{ textAlign: "center", padding: 60, color: "#64748b" }}>
      <div style={{ fontSize: 48 }}>🔍</div>
      <p>No events found. Try a different search.</p>
    </div>
  );
  return (
    <div style={{
      display: "grid",
      gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
      gap: 24,
    }}>
      {filtered.map(e => (
        <EventCard key={e.id} event={e} onViewDetails={onViewDetails} />
      ))}
    </div>
  );
}

function LoadingSpinner() {
  return (
    <div style={{ display: "flex", justifyContent: "center", padding: 80 }}>
      <div style={{
        width: 48, height: 48, border: "4px solid rgba(108,99,255,0.3)",
        borderTop: "4px solid #6c63ff", borderRadius: "50%",
        animation: "spin 0.8s linear infinite",
      }} />
    </div>
  );
}

// ─────────────────────────────────────────────
// 5. SPA ROUTING — Basic, Nested, Dynamic, Protected
// ─────────────────────────────────────────────
function useRouter() {
  const [route, setRoute] = useState("home");
  const [params, setParams] = useState({});
  const navigate = useCallback((r, p = {}) => {
    setRoute(r);
    setParams(p);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);
  return { route, params, navigate };
}

function ProtectedRoute({ user, children, onNavigate }) {
  if (!user) {
    return (
      <div style={{ textAlign: "center", padding: 80, color: "#94a3b8" }}>
        <div style={{ fontSize: 64 }}>🔐</div>
        <h2 style={{ color: "#f1f5f9" }}>Login Required</h2>
        <p>Please log in to access this page.</p>
        <button onClick={() => onNavigate("login")} style={btnStyle}>Login Now</button>
      </div>
    );
  }
  return children;
}

// ─────────────────────────────────────────────
// 6. FORMS — Controlled (useState) + Uncontrolled (useRef) + Validation
// ─────────────────────────────────────────────
function LoginPage({ onLogin, onNavigate }) {
  // Controlled components
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  // Uncontrolled component via useRef
  const rememberMeRef = useRef(null);

  const validate = () => {
    const errs = {};
    if (!email) errs.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(email)) errs.email = "Enter a valid email";
    if (!password) errs.password = "Password is required";
    else if (password.length < 6) errs.password = "Minimum 6 characters";
    return errs;
  };

  const handleSubmit = () => {
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    setTimeout(() => {
      const remember = rememberMeRef.current?.checked;
      onLogin({ email, name: email.split("@")[0], remember });
      setLoading(false);
    }, 800);
  };

  return (
    <div style={{ maxWidth: 440, margin: "0 auto", padding: "40px 20px" }}>
      <div style={{
        background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)",
        borderRadius: 20, padding: 40,
      }}>
        <h2 style={{ color: "#f1f5f9", textAlign: "center", marginBottom: 8 }}>Welcome Back 👋</h2>
        <p style={{ color: "#64748b", textAlign: "center", marginBottom: 32 }}>Sign in to your account</p>

        <FieldGroup label="Email Address" error={errors.email}>
          <input
            type="email" value={email} onChange={e => { setEmail(e.target.value); setErrors(p => ({...p, email:""})); }}
            placeholder="you@example.com" style={inputStyle(!!errors.email)}
          />
        </FieldGroup>
        <FieldGroup label="Password" error={errors.password}>
          <input
            type="password" value={password} onChange={e => { setPassword(e.target.value); setErrors(p => ({...p, password:""})); }}
            placeholder="••••••••" style={inputStyle(!!errors.password)}
          />
        </FieldGroup>

        {/* Uncontrolled component */}
        <label style={{ display: "flex", alignItems: "center", gap: 10, color: "#94a3b8", marginBottom: 24, cursor: "pointer" }}>
          <input ref={rememberMeRef} type="checkbox" style={{ accentColor: "#6c63ff" }} />
          Remember me on this device
        </label>

        <button onClick={handleSubmit} disabled={loading} style={{ ...btnStyle, width: "100%", opacity: loading ? 0.7 : 1 }}>
          {loading ? "Signing in..." : "Sign In"}
        </button>
        <p style={{ color: "#64748b", textAlign: "center", marginTop: 20, fontSize: 14 }}>
          Don't have an account?{" "}
          <span style={{ color: "#a78bfa", cursor: "pointer" }} onClick={() => onNavigate("register")}>Sign Up</span>
        </p>
        <div style={{ marginTop: 16, padding: 12, background: "rgba(108,99,255,0.1)", borderRadius: 8, fontSize: 12, color: "#94a3b8", textAlign: "center" }}>
          Demo: use any email + 6+ char password
        </div>
      </div>
    </div>
  );
}

function RegisterPage({ onLogin, onNavigate }) {
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "", phone: "" });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const phoneRef = useRef(null); // uncontrolled demo

  const set = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }));

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = "Name is required";
    if (!form.email || !/\S+@\S+\.\S+/.test(form.email)) errs.email = "Valid email required";
    if (form.password.length < 6) errs.password = "Min 6 characters";
    if (form.password !== form.confirm) errs.confirm = "Passwords don't match";
    return errs;
  };

  const handleSubmit = () => {
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    setTimeout(() => {
      onLogin({ name: form.name, email: form.email, phone: phoneRef.current?.value });
      setLoading(false);
    }, 800);
  };

  return (
    <div style={{ maxWidth: 480, margin: "0 auto", padding: "40px 20px" }}>
      <div style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 20, padding: 40 }}>
        <h2 style={{ color: "#f1f5f9", textAlign: "center", marginBottom: 8 }}>Create Account 🎉</h2>
        <p style={{ color: "#64748b", textAlign: "center", marginBottom: 28 }}>Join thousands of event-goers</p>
        {[
          { key: "name", label: "Full Name", type: "text", placeholder: "Arjun Reddy" },
          { key: "email", label: "Email", type: "email", placeholder: "you@example.com" },
          { key: "password", label: "Password", type: "password", placeholder: "Min 6 characters" },
          { key: "confirm", label: "Confirm Password", type: "password", placeholder: "Repeat password" },
        ].map(({ key, label, type, placeholder }) => (
          <FieldGroup key={key} label={label} error={errors[key]}>
            <input type={type} value={form[key]} onChange={set(key)} placeholder={placeholder} style={inputStyle(!!errors[key])} />
          </FieldGroup>
        ))}
        {/* Uncontrolled input */}
        <FieldGroup label="Phone (optional)">
          <input ref={phoneRef} type="tel" placeholder="+91 98765 43210" style={inputStyle(false)} />
        </FieldGroup>
        <button onClick={handleSubmit} disabled={loading} style={{ ...btnStyle, width: "100%", opacity: loading ? 0.7 : 1 }}>
          {loading ? "Creating..." : "Create Account"}
        </button>
        <p style={{ color: "#64748b", textAlign: "center", marginTop: 20, fontSize: 14 }}>
          Already have one?{" "}
          <span style={{ color: "#a78bfa", cursor: "pointer" }} onClick={() => onNavigate("login")}>Sign In</span>
        </p>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// 7. EVENT DETAIL — Dynamic Route
// ─────────────────────────────────────────────
function EventDetailPage({ event, onNavigate }) {
  const { state, dispatch } = useContext(AppContext);
  const [selectedSeat, setSelectedSeat] = useState(null);
  const [bookedSeats] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem(`booked_${event.id}`) || "[]");
    } catch { return []; }
  });
  const [msg, setMsg] = useState("");

  const addToCart = () => {
    if (!selectedSeat) { setMsg("⚠️ Please select a seat first"); return; }
    if (!state.user) { onNavigate("login"); return; }
    dispatch({ type: "ADD_TO_CART", payload: { ...event, seat: selectedSeat, cartId: Date.now() } });
    dispatch({ type: "ADD_NOTIFICATION", payload: { id: Date.now(), text: `${event.title} (${selectedSeat}) added to cart`, time: new Date().toLocaleTimeString() } });
    setMsg(`✅ Seat ${selectedSeat} added to cart!`);
    setTimeout(() => setMsg(""), 3000);
  };

  return (
    <div style={{ maxWidth: 800, margin: "0 auto", padding: "40px 20px" }}>
      <button onClick={() => onNavigate("events")} style={{ background: "transparent", border: "1px solid rgba(255,255,255,0.15)", color: "#94a3b8", padding: "8px 20px", borderRadius: 8, cursor: "pointer", marginBottom: 24 }}>
        ← Back to Events
      </button>
      <div style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 20, overflow: "hidden" }}>
        <div style={{ height: 200, background: event.gradient, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 80 }}>
          {event.image}
        </div>
        <div style={{ padding: 32 }}>
          <h1 style={{ color: "#f1f5f9", margin: "0 0 12px", fontSize: 28 }}>{event.title}</h1>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 16 }}>
            {event.tags.map(t => <span key={t} style={{ background: "rgba(108,99,255,0.2)", color: "#a78bfa", padding: "3px 12px", borderRadius: 20, fontSize: 12 }}>{t}</span>)}
          </div>
          <p style={{ color: "#94a3b8", lineHeight: 1.7, marginBottom: 24 }}>{event.description}</p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 28 }}>
            {[
              ["📅 Date", event.date],
              ["⏰ Time", event.time],
              ["📍 Venue", event.venue],
              ["💰 Price", `₹${event.price.toLocaleString()}`],
            ].map(([k, v]) => (
              <div key={k} style={{ background: "rgba(255,255,255,0.03)", borderRadius: 10, padding: "12px 16px" }}>
                <div style={{ color: "#64748b", fontSize: 12, marginBottom: 4 }}>{k}</div>
                <div style={{ color: "#f1f5f9", fontWeight: 600 }}>{v}</div>
              </div>
            ))}
          </div>
          <h3 style={{ color: "#f1f5f9", marginBottom: 16 }}>Select a Seat</h3>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 24 }}>
            {event.seats.map(seat => {
              const booked = bookedSeats.includes(seat);
              const selected = selectedSeat === seat;
              return (
                <button key={seat} disabled={booked} onClick={() => setSelectedSeat(seat)}
                  style={{
                    padding: "8px 18px", borderRadius: 8, border: "1px solid",
                    cursor: booked ? "not-allowed" : "pointer", fontWeight: 600,
                    background: booked ? "rgba(100,116,139,0.1)" : selected ? "linear-gradient(135deg,#6c63ff,#a855f7)" : "rgba(255,255,255,0.05)",
                    borderColor: booked ? "rgba(100,116,139,0.2)" : selected ? "transparent" : "rgba(255,255,255,0.1)",
                    color: booked ? "#475569" : "#f1f5f9",
                    transition: "all 0.2s",
                  }}>
                  {seat}
                </button>
              );
            })}
          </div>
          {msg && <div style={{ background: "rgba(108,99,255,0.15)", border: "1px solid rgba(108,99,255,0.3)", borderRadius: 10, padding: "12px 16px", color: "#c4b5fd", marginBottom: 16 }}>{msg}</div>}
          <button onClick={addToCart} style={{ ...btnStyle, width: "100%" }}>Add to Cart 🛒</button>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// 8. CART — Browser Storage (sessionStorage + localStorage)
// ─────────────────────────────────────────────
function CartPage({ onNavigate }) {
  const { state, dispatch } = useContext(AppContext);
  const total = useCartTotal(state.cart);
  const [checkoutDone, setCheckoutDone] = useState(false);

  // Persist cart to localStorage via useEffect
  useEffect(() => {
    try {
      localStorage.setItem("etk_cart", JSON.stringify(state.cart));
    } catch {}
  }, [state.cart]);

  const checkout = () => {
    // Save order to sessionStorage (session-level cache)
    const order = { id: `ORD-${Date.now()}`, items: state.cart, total, date: new Date().toISOString() };
    try {
      const prev = JSON.parse(localStorage.getItem("etk_orders") || "[]");
      localStorage.setItem("etk_orders", JSON.stringify([order, ...prev]));
    } catch {}
    dispatch({ type: "CLEAR_CART" });
    dispatch({ type: "ADD_NOTIFICATION", payload: { id: Date.now(), text: `Order ${order.id} confirmed! ✅`, time: new Date().toLocaleTimeString() } });
    setCheckoutDone(true);
  };

  if (checkoutDone) return (
    <div style={{ textAlign: "center", padding: 80 }}>
      <div style={{ fontSize: 80 }}>🎉</div>
      <h2 style={{ color: "#f1f5f9" }}>Booking Confirmed!</h2>
      <p style={{ color: "#94a3b8" }}>Your tickets have been saved. Check My Bookings.</p>
      <button onClick={() => onNavigate("bookings")} style={btnStyle}>View My Bookings</button>
    </div>
  );

  if (!state.cart.length) return (
    <div style={{ textAlign: "center", padding: 80 }}>
      <div style={{ fontSize: 64 }}>🛒</div>
      <h2 style={{ color: "#f1f5f9" }}>Your cart is empty</h2>
      <p style={{ color: "#64748b" }}>Discover exciting events and add tickets!</p>
      <button onClick={() => onNavigate("events")} style={btnStyle}>Browse Events</button>
    </div>
  );

  return (
    <div style={{ maxWidth: 700, margin: "0 auto", padding: "40px 20px" }}>
      <h2 style={{ color: "#f1f5f9", marginBottom: 24 }}>Your Cart 🛒</h2>
      <div style={{ display: "flex", flexDirection: "column", gap: 16, marginBottom: 24 }}>
        {state.cart.map((item, idx) => (
          <div key={idx} style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 14, padding: 20, display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{ width: 56, height: 56, borderRadius: 12, background: item.gradient, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, flexShrink: 0 }}>{item.image}</div>
            <div style={{ flex: 1 }}>
              <div style={{ color: "#f1f5f9", fontWeight: 700 }}>{item.title}</div>
              <div style={{ color: "#94a3b8", fontSize: 13 }}>Seat: {item.seat} · {item.date}</div>
            </div>
            <div style={{ color: "#a78bfa", fontWeight: 700, fontSize: 18 }}>₹{item.price.toLocaleString()}</div>
            <button onClick={() => dispatch({ type: "REMOVE_FROM_CART", payload: idx })}
              style={{ background: "rgba(239,68,68,0.15)", border: "none", color: "#f87171", borderRadius: 8, padding: "6px 12px", cursor: "pointer" }}>✕</button>
          </div>
        ))}
      </div>
      <div style={{ background: "rgba(108,99,255,0.1)", border: "1px solid rgba(108,99,255,0.2)", borderRadius: 14, padding: 24 }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
          <span style={{ color: "#94a3b8" }}>Subtotal ({state.cart.length} item{state.cart.length > 1 ? "s" : ""})</span>
          <span style={{ color: "#f1f5f9", fontWeight: 600 }}>₹{total.toLocaleString()}</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 20 }}>
          <span style={{ color: "#94a3b8" }}>Platform fee</span>
          <span style={{ color: "#f1f5f9" }}>₹{Math.round(total * 0.02).toLocaleString()}</span>
        </div>
        <div style={{ height: 1, background: "rgba(255,255,255,0.08)", marginBottom: 20 }} />
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 24 }}>
          <span style={{ color: "#f1f5f9", fontWeight: 700, fontSize: 18 }}>Total</span>
          <span style={{ color: "#a78bfa", fontWeight: 800, fontSize: 22 }}>₹{(total + Math.round(total * 0.02)).toLocaleString()}</span>
        </div>
        <button onClick={checkout} style={{ ...btnStyle, width: "100%" }}>Confirm Booking →</button>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// 9. BOOKINGS — localStorage read
// ─────────────────────────────────────────────
function BookingsPage() {
  const [orders, setOrders] = useState([]);
  useEffect(() => {
    try { setOrders(JSON.parse(localStorage.getItem("etk_orders") || "[]")); } catch {}
  }, []);

  if (!orders.length) return (
    <div style={{ textAlign: "center", padding: 80 }}>
      <div style={{ fontSize: 64 }}>🎟️</div>
      <h2 style={{ color: "#f1f5f9" }}>No Bookings Yet</h2>
      <p style={{ color: "#64748b" }}>Your confirmed orders will appear here.</p>
    </div>
  );

  return (
    <div style={{ maxWidth: 700, margin: "0 auto", padding: "40px 20px" }}>
      <h2 style={{ color: "#f1f5f9", marginBottom: 24 }}>My Bookings 🎟️</h2>
      {orders.map((order, i) => (
        <div key={i} style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 16, padding: 24, marginBottom: 16 }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
            <span style={{ color: "#a78bfa", fontWeight: 700 }}>{order.id}</span>
            <span style={{ color: "#10b981", background: "rgba(16,185,129,0.1)", padding: "4px 12px", borderRadius: 20, fontSize: 12 }}>Confirmed ✓</span>
          </div>
          <p style={{ color: "#64748b", fontSize: 13, margin: "0 0 12px" }}>{new Date(order.date).toLocaleString()}</p>
          {order.items.map((item, j) => (
            <div key={j} style={{ display: "flex", justifyContent: "space-between", color: "#94a3b8", fontSize: 14, marginBottom: 4 }}>
              <span>{item.image} {item.title} — Seat {item.seat}</span>
              <span>₹{item.price.toLocaleString()}</span>
            </div>
          ))}
          <div style={{ borderTop: "1px solid rgba(255,255,255,0.06)", marginTop: 12, paddingTop: 12, display: "flex", justifyContent: "space-between" }}>
            <span style={{ color: "#64748b" }}>Total Paid</span>
            <span style={{ color: "#f1f5f9", fontWeight: 700 }}>₹{order.total.toLocaleString()}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

// ─────────────────────────────────────────────
// 10. HOME PAGE
// ─────────────────────────────────────────────
function HeroSection({ onNavigate }) {
  const [tick, setTick] = useState(0);
  const headlines = ["Discover Live Events", "Book Your Tickets", "Create Memories"];
  useEffect(() => {
    const t = setInterval(() => setTick(p => (p + 1) % headlines.length), 2500);
    return () => clearInterval(t);
  }, []);

  return (
    <div style={{
      background: "linear-gradient(135deg, rgba(108,99,255,0.15) 0%, rgba(168,85,247,0.1) 50%, rgba(14,165,233,0.1) 100%)",
      borderRadius: 24, padding: "80px 40px", textAlign: "center", marginBottom: 60,
      border: "1px solid rgba(108,99,255,0.2)", position: "relative", overflow: "hidden",
    }}>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 0%, rgba(108,99,255,0.2) 0%, transparent 70%)", pointerEvents: "none" }} />
      <div style={{ position: "relative" }}>
        <span style={{ background: "rgba(108,99,255,0.2)", color: "#a78bfa", padding: "6px 18px", borderRadius: 20, fontSize: 13, fontWeight: 600 }}>
          🎟️ Hyderabad's #1 Event Platform
        </span>
        <h1 style={{ fontSize: "clamp(32px,5vw,64px)", fontWeight: 900, margin: "24px 0 16px", color: "#f1f5f9", lineHeight: 1.15 }}>
          {headlines[tick]}
          <span style={{ display: "block", background: "linear-gradient(135deg,#6c63ff,#a855f7,#0ea5e9)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
            Near You
          </span>
        </h1>
        <p style={{ color: "#94a3b8", fontSize: 18, maxWidth: 500, margin: "0 auto 36px" }}>
          Concerts, tech summits, food festivals, sports — all in one place. Instant booking, real seats.
        </p>
        <div style={{ display: "flex", gap: 16, justifyContent: "center", flexWrap: "wrap" }}>
          <button onClick={() => onNavigate("events")} style={btnStyle}>Explore Events →</button>
          <button onClick={() => onNavigate("register")} style={{ ...btnStyle, background: "transparent", border: "1px solid rgba(255,255,255,0.2)" }}>
            Sign Up Free
          </button>
        </div>
      </div>
    </div>
  );
}

function StatsBar() {
  const stats = [["10,000+", "Events Hosted"], ["2.5M+", "Tickets Sold"], ["500+", "Cities"], ["4.9★", "User Rating"]];
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 16, marginBottom: 60 }}>
      {stats.map(([num, label]) => (
        <div key={label} style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 14, padding: 20, textAlign: "center" }}>
          <div style={{ color: "#a78bfa", fontSize: 28, fontWeight: 800 }}>{num}</div>
          <div style={{ color: "#64748b", fontSize: 13 }}>{label}</div>
        </div>
      ))}
    </div>
  );
}

// ─────────────────────────────────────────────
// 11. NAVBAR — Smart (Container) Component
// ─────────────────────────────────────────────
function Navbar({ route, navigate }) {
  const { state, dispatch } = useContext(AppContext);
  const [menuOpen, setMenuOpen] = useState(false);
  const cartCount = state.cart.length;

  const links = [
    { id: "home", label: "Home" },
    { id: "events", label: "Events" },
    ...(state.user ? [
      { id: "cart", label: `Cart${cartCount > 0 ? ` (${cartCount})` : ""}` },
      { id: "bookings", label: "My Bookings" },
      { id: "notifications", label: "🔔" },
    ] : []),
  ];

  return (
    <nav style={{
      background: "rgba(10,10,15,0.95)", backdropFilter: "blur(20px)",
      borderBottom: "1px solid rgba(255,255,255,0.06)",
      position: "sticky", top: 0, zIndex: 100, padding: "0 24px",
    }}>
      <div style={{ maxWidth: 1200, margin: "0 auto", display: "flex", alignItems: "center", height: 64, gap: 32 }}>
        <div onClick={() => navigate("home")} style={{ cursor: "pointer", display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: "linear-gradient(135deg,#6c63ff,#a855f7)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>🎟️</div>
          <span style={{ color: "#f1f5f9", fontWeight: 800, fontSize: 18 }}>TicketX</span>
        </div>
        <div style={{ display: "flex", gap: 4, flex: 1 }}>
          {links.map(l => (
            <button key={l.id} onClick={() => navigate(l.id)} style={{
              background: route === l.id ? "rgba(108,99,255,0.2)" : "transparent",
              border: "none", color: route === l.id ? "#a78bfa" : "#94a3b8",
              padding: "6px 14px", borderRadius: 8, cursor: "pointer",
              fontWeight: route === l.id ? 700 : 400, transition: "all 0.2s",
            }}>{l.label}</button>
          ))}
        </div>
        {state.user ? (
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ color: "#94a3b8", fontSize: 14 }}>Hi, {state.user.name}</span>
            <button onClick={() => dispatch({ type: "LOGOUT" })} style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)", color: "#f87171", padding: "6px 14px", borderRadius: 8, cursor: "pointer", fontSize: 13 }}>Logout</button>
          </div>
        ) : (
          <div style={{ display: "flex", gap: 8 }}>
            <button onClick={() => navigate("login")} style={{ background: "transparent", border: "1px solid rgba(255,255,255,0.15)", color: "#94a3b8", padding: "6px 16px", borderRadius: 8, cursor: "pointer" }}>Login</button>
            <button onClick={() => navigate("register")} style={btnStyle}>Sign Up</button>
          </div>
        )}
      </div>
    </nav>
  );
}

// ─────────────────────────────────────────────
// 12. NOTIFICATIONS PAGE
// ─────────────────────────────────────────────
function NotificationsPage() {
  const { state, dispatch } = useContext(AppContext);
  return (
    <div style={{ maxWidth: 600, margin: "0 auto", padding: "40px 20px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <h2 style={{ color: "#f1f5f9", margin: 0 }}>Notifications 🔔</h2>
        {state.notifications.length > 0 && (
          <button onClick={() => dispatch({ type: "SET_NOTIFICATIONS", payload: [] })}
            style={{ background: "rgba(239,68,68,0.1)", border: "none", color: "#f87171", padding: "6px 14px", borderRadius: 8, cursor: "pointer" }}>
            Clear All
          </button>
        )}
      </div>
      {state.notifications.length === 0 ? (
        <div style={{ textAlign: "center", padding: 60, color: "#64748b" }}>
          <div style={{ fontSize: 48 }}>🔕</div>
          <p>No notifications yet</p>
        </div>
      ) : (
        state.notifications.map(n => (
          <div key={n.id} style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 12, padding: "16px 20px", marginBottom: 12 }}>
            <p style={{ color: "#f1f5f9", margin: "0 0 4px" }}>{n.text}</p>
            <span style={{ color: "#64748b", fontSize: 12 }}>{n.time}</span>
          </div>
        ))
      )}
    </div>
  );
}

// ─────────────────────────────────────────────
// SHARED HELPERS / STYLED UTILS
// ─────────────────────────────────────────────
const btnStyle = {
  background: "linear-gradient(135deg,#6c63ff,#a855f7)",
  border: "none", color: "#fff", padding: "10px 24px",
  borderRadius: 10, cursor: "pointer", fontWeight: 700,
  fontSize: 15, transition: "opacity 0.2s",
};

const inputStyle = (hasErr) => ({
  width: "100%", background: "rgba(255,255,255,0.05)",
  border: `1px solid ${hasErr ? "#ef4444" : "rgba(255,255,255,0.1)"}`,
  borderRadius: 10, padding: "12px 16px", color: "#f1f5f9",
  fontSize: 15, outline: "none", boxSizing: "border-box",
});

function FieldGroup({ label, error, children }) {
  return (
    <div style={{ marginBottom: 18 }}>
      <label style={{ display: "block", color: "#94a3b8", fontSize: 13, marginBottom: 6, fontWeight: 500 }}>{label}</label>
      {children}
      {error && <span style={{ color: "#f87171", fontSize: 12, marginTop: 4, display: "block" }}>{error}</span>}
    </div>
  );
}

// ─────────────────────────────────────────────
// 13. ROOT APP
// ─────────────────────────────────────────────
export default function App() {
  const [state, dispatch] = useReducer(appReducer, initialState, (init) => {
    // Hydrate cart from localStorage on load (useEffect replacement for initial state)
    try {
      const savedCart = JSON.parse(localStorage.getItem("etk_cart") || "[]");
      return { ...init, cart: savedCart };
    } catch { return init; }
  });

  const { route, params, navigate } = useRouter();
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [filterCategory, setFilterCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  // Persist user to sessionStorage
  useEffect(() => {
    if (state.user) {
      sessionStorage.setItem("etk_user", JSON.stringify(state.user));
    } else {
      sessionStorage.removeItem("etk_user");
    }
  }, [state.user]);

  // Restore user from session
  useEffect(() => {
    try {
      const u = JSON.parse(sessionStorage.getItem("etk_user"));
      if (u) dispatch({ type: "SET_USER", payload: u });
    } catch {}
  }, []);

  const handleLogin = (user) => {
    dispatch({ type: "SET_USER", payload: user });
    dispatch({ type: "ADD_NOTIFICATION", payload: { id: Date.now(), text: `Welcome back, ${user.name}! 👋`, time: new Date().toLocaleTimeString() } });
    navigate("events");
  };

  const handleViewDetails = (event) => {
    setSelectedEvent(event);
    navigate("event-detail");
  };

  const CATEGORIES = ["All", "Music", "Conference", "Food", "Sports", "Comedy", "Wellness"];

  const renderPage = () => {
    switch (route) {
      case "home":
        return (
          <div style={{ maxWidth: 1200, margin: "0 auto", padding: "40px 20px" }}>
            <HeroSection onNavigate={navigate} />
            <StatsBar />
            <h2 style={{ color: "#f1f5f9", marginBottom: 24 }}>Featured Events</h2>
            <EventListContainer onViewDetails={handleViewDetails} filterCategory="Music" searchQuery="" />
          </div>
        );
      case "events":
        return (
          <div style={{ maxWidth: 1200, margin: "0 auto", padding: "40px 20px" }}>
            <h2 style={{ color: "#f1f5f9", marginBottom: 24 }}>All Events</h2>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 24, alignItems: "center" }}>
              <input
                value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                placeholder="🔍  Search events..."
                style={{ ...inputStyle(false), flex: 1, minWidth: 200, maxWidth: 340 }}
              />
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {CATEGORIES.map(c => (
                  <button key={c} onClick={() => setFilterCategory(c)} style={{
                    background: filterCategory === c ? "linear-gradient(135deg,#6c63ff,#a855f7)" : "rgba(255,255,255,0.05)",
                    border: "1px solid rgba(255,255,255,0.1)",
                    color: filterCategory === c ? "#fff" : "#94a3b8",
                    padding: "6px 16px", borderRadius: 20, cursor: "pointer", fontSize: 13,
                  }}>{c}</button>
                ))}
              </div>
            </div>
            <ErrorBoundary>
              <EventListContainer onViewDetails={handleViewDetails} filterCategory={filterCategory} searchQuery={searchQuery} />
            </ErrorBoundary>
          </div>
        );
      case "event-detail":
        return selectedEvent ? (
          <EventDetailPage event={selectedEvent} onNavigate={navigate} />
        ) : <div style={{ padding: 40, color: "#94a3b8", textAlign: "center" }}>Event not found.</div>;
      case "cart":
        return <ProtectedRoute user={state.user} onNavigate={navigate}><CartPage onNavigate={navigate} /></ProtectedRoute>;
      case "bookings":
        return <ProtectedRoute user={state.user} onNavigate={navigate}><BookingsPage /></ProtectedRoute>;
      case "notifications":
        return <ProtectedRoute user={state.user} onNavigate={navigate}><NotificationsPage /></ProtectedRoute>;
      case "login":
        return <LoginPage onLogin={handleLogin} onNavigate={navigate} />;
      case "register":
        return <RegisterPage onLogin={handleLogin} onNavigate={navigate} />;
      default:
        return <div style={{ padding: 80, textAlign: "center", color: "#94a3b8" }}>Page not found.</div>;
    }
  };

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #0a0a0f; font-family: 'Inter', system-ui, sans-serif; color: #f1f5f9; }
        @keyframes spin { to { transform: rotate(360deg); } }
        input::placeholder { color: #475569; }
        button:hover { opacity: 0.88; }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: #0a0a0f; }
        ::-webkit-scrollbar-thumb { background: #2d2d3d; border-radius: 3px; }
      `}</style>
      <ErrorBoundary>
        <Navbar route={route} navigate={navigate} />
        <main style={{ minHeight: "calc(100vh - 64px)" }}>
          {renderPage()}
        </main>
        <footer style={{
          borderTop: "1px solid rgba(255,255,255,0.06)", padding: "32px 24px",
          textAlign: "center", color: "#475569", fontSize: 13,
        }}>
          <div style={{ marginBottom: 8 }}>
            <span style={{ color: "#a78bfa", fontWeight: 700 }}>TicketX</span> — Event Ticket Platform
          </div>
          <p>Built with React · Deployed on Netlify/Vercel · © 2025</p>
          <div style={{ marginTop: 12, display: "flex", justifyContent: "center", gap: 24 }}>
            {["useState", "useRef", "useEffect", "useContext", "useReducer", "ErrorBoundary", "SPA Routing", "LocalStorage"].map(t => (
              <span key={t} style={{ background: "rgba(108,99,255,0.1)", color: "#7c6fff", padding: "2px 10px", borderRadius: 20, fontSize: 11 }}>{t}</span>
            ))}
          </div>
        </footer>
      </ErrorBoundary>
    </AppContext.Provider>
  );
}


