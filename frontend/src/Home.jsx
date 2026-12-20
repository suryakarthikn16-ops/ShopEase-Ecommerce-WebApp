import { useEffect, useState } from "react";
import {
  ShoppingCart,
  Search,
  User,
  Package,
  ShieldCheck,
  LogOut,
} from "lucide-react";
import "./App.css";

const API = "https://shopease-ecommerce-webapp.onrender.com";

function App() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [cartCount, setCartCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "null");

  useEffect(() => {
    fetchProducts();
    if (token) fetchCartCount();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await fetch(`${API}/api/products`);
      const data = await response.json();
      setProducts(data);
    } catch (error) {
      console.error("Product loading failed:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCartCount = async () => {
    try {
      const response = await fetch(`${API}/api/cart`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await response.json();

      if (response.ok && Array.isArray(data)) {
        setCartCount(
          data.reduce((sum, item) => sum + Number(item.quantity), 0)
        );
      }
    } catch (error) {
      console.error("Cart loading failed:", error);
    }
  };

  const addToCart = async (productId) => {
    if (!token) {
      alert("Please login to add products to cart.");
      window.location.href = "/login";
      return;
    }

    try {
      const response = await fetch(`${API}/api/cart/add`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ product_id: productId, quantity: 1 }),
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.message);

      alert(data.message);
      fetchCartCount();
    } catch (error) {
      alert(error.message);
    }
  };

  const handleLogout = () => {
    const confirmLogout = window.confirm("Are you sure you want to logout?");

    if (!confirmLogout) return;

    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setCartCount(0);

    alert("Logged out successfully!");
    window.location.href = "/";
  };

  const filteredProducts = products.filter((product) =>
    product.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="app">
      <header className="navbar">
        <div className="logo">
          Shop<span>Ease</span>.
        </div>

        <div className="search-box">
          <Search size={19} />
          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <nav className="nav-actions">
          <a href="#home">Home</a>
          <a href="#products">Products</a>

          <button
            className="cart-button"
            onClick={() => {
              window.location.href = "/cart";
            }}
          >
            <ShoppingCart size={20} />
            Cart <span className="cart-count">{cartCount}</span>
          </button>

          {user && (
            <button
              className="cart-button"
              onClick={() => {
                window.location.href = "/orders";
              }}
            >
              <Package size={18} />
              My Orders
            </button>
          )}

          {user?.role === "Admin" && (
            <button
              className="cart-button"
              onClick={() => {
                window.location.href = "/admin";
              }}
            >
              <ShieldCheck size={18} />
              Admin Dashboard
            </button>
          )}

          {user ? (
            <>
              <span className="user-name">
                <User size={18} /> {user.name}
              </span>

              <button className="cart-button" onClick={handleLogout}>
                <LogOut size={18} />
                Logout
              </button>
            </>
          ) : (
            <a href="/login" className="login-link">
              Login
            </a>
          )}
        </nav>
      </header>

      <main>
        <section className="hero" id="home">
          <div className="hero-content">
            <p className="hero-tag">WELCOME TO SHOPEASE</p>

            <h1>
              Discover Your <span>Perfect Style.</span>
            </h1>

            <p>
              Find amazing products at amazing prices.
              Your everyday shopping destination starts here.
            </p>

            <a href="#products" className="shop-now">
              Shop Now →
            </a>
          </div>

          <div className="hero-image">
            <img
              src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=900"
              alt="Shopping store"
            />
          </div>
        </section>

        <section className="products-section" id="products">
          <div className="section-heading">
            <div>
              <p className="section-tag">OUR COLLECTION</p>
              <h2>Featured Products</h2>
            </div>

            <p>Discover products picked just for you.</p>
          </div>

          {loading ? (
            <p className="status-message">Loading products...</p>
          ) : filteredProducts.length === 0 ? (
            <p className="status-message">No products found.</p>
          ) : (
            <div className="product-grid">
              {filteredProducts.map((product) => (
                <div className="product-card" key={product.id}>
                  <div className="product-image">
                    <img
                      src={product.image || "https://placehold.co/300x300"}
                      alt={product.name}
                    />

                    <span className="category">{product.category}</span>
                  </div>

                  <div className="product-info">
                    <h3>{product.name}</h3>
                    <p>{product.description}</p>

                    <div className="product-bottom">
                      <strong>
                        ₹{Number(product.price).toLocaleString("en-IN")}
                      </strong>

                      <button
                        onClick={() => addToCart(product.id)}
                        disabled={product.stock <= 0}
                      >
                        <ShoppingCart size={17} />
                        {product.stock <= 0 ? "Out of Stock" : "Add"}
                      </button>
                    </div>

                    <small>Stock: {product.stock}</small>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      <footer>
        <div className="footer-logo">
          Shop<span>Ease</span>.
        </div>

        <p>Your everyday shopping destination.</p>
        <p>© 2026 ShopEase. All rights reserved.</p>
      </footer>
    </div>
  );
}

export default App;