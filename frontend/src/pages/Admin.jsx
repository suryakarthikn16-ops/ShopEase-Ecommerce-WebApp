import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";

const API = "https://shopease-ecommerce-webapp.onrender.com";

function Admin() {
  const navigate = useNavigate();

  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "null");

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState({
    name: "",
    description: "",
    price: "",
    image: "",
    category: "",
    stock: "",
  });

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }

    if (user?.role !== "Admin") {
      alert("Access denied! Admin only.");
      navigate("/");
      return;
    }

    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await fetch(`${API}/api/products`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error("Failed to fetch products");
      }

      setProducts(data);
    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const resetForm = () => {
    setForm({
      name: "",
      description: "",
      price: "",
      image: "",
      category: "",
      stock: "",
    });
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const url = editingId
        ? `${API}/api/products/${editingId}`
        : `${API}/api/products`;

      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...form,
          price: Number(form.price),
          stock: Number(form.stock),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Product operation failed");
      }

      alert(
        editingId
          ? "Product updated successfully!"
          : "Product added successfully!"
      );

      resetForm();
      fetchProducts();
    } catch (error) {
      alert(error.message);
    }
  };

  const editProduct = (product) => {
    setEditingId(product.id);

    setForm({
      name: product.name || "",
      description: product.description || "",
      price: product.price || "",
      image: product.image || "",
      category: product.category || "",
      stock: product.stock || 0,
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deleteProduct = async (id) => {
    if (!window.confirm("Are you sure you want to delete this product?")) {
      return;
    }

    try {
      const response = await fetch(`${API}/api/products/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Delete failed");
      }

      alert("Product deleted successfully!");
      fetchProducts();
    } catch (error) {
      alert(error.message);
    }
  };

  if (!token || user?.role !== "Admin") {
    return null;
  }

  return (
    <div className="admin-page">
      <header className="admin-header">
        <h1>ShopEase Admin Dashboard</h1>

        <div className="admin-nav-links">
          <Link to="/admin/orders">Manage Orders</Link>
          <Link to="/">← Back to Store</Link>
        </div>
      </header>

      <div className="admin-content">
        <h2>{editingId ? "Edit Product" : "Add New Product"}</h2>

        <form className="admin-form" onSubmit={handleSubmit}>
          <input
            name="name"
            placeholder="Product Name"
            value={form.name}
            onChange={handleChange}
            required
          />

          <textarea
            name="description"
            placeholder="Product Description"
            value={form.description}
            onChange={handleChange}
            required
          />

          <input
            name="price"
            type="number"
            min="0.01"
            step="0.01"
            placeholder="Price"
            value={form.price}
            onChange={handleChange}
            required
          />

          <input
            name="image"
            placeholder="Image URL"
            value={form.image}
            onChange={handleChange}
          />

          <input
            name="category"
            placeholder="Category"
            value={form.category}
            onChange={handleChange}
            required
          />

          <input
            name="stock"
            type="number"
            min="0"
            placeholder="Stock"
            value={form.stock}
            onChange={handleChange}
            required
          />

          <button type="submit">
            {editingId ? "Update Product" : "Add Product"}
          </button>

          {editingId && (
            <button type="button" onClick={resetForm}>
              Cancel Edit
            </button>
          )}
        </form>

        <h2>Manage Products ({products.length})</h2>

        {loading ? (
          <p>Loading products...</p>
        ) : (
          <div className="admin-products">
            {products.map((product) => (
              <div className="admin-product-card" key={product.id}>
                <img
                  src={product.image || "https://placehold.co/120x120"}
                  alt={product.name}
                />

                <div>
                  <h3>{product.name}</h3>
                  <p>Price: ₹{product.price}</p>
                  <p>Category: {product.category}</p>
                  <p>Stock: {product.stock}</p>

                  <button onClick={() => editProduct(product)}>
                    Edit
                  </button>

                  <button onClick={() => deleteProduct(product.id)}>
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Admin;