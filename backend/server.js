const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();

const db = require("./db");

app.use(cors());
app.use(express.json());

// Authentication Routes
app.use("/api/auth", require("./routes/auth"));
app.use("/api/products", require("./routes/products"));
// Cart Routes
app.use("/api/cart", require("./routes/cart"));
// Order Routes
app.use("/api/orders", require("./routes/orders"));
// Home Route
app.get("/", (req, res) => {
    res.send("ShopEase Backend Server is Running!");
});

// Database Test
app.get("/api/test-db", (req, res) => {
    db.query("SELECT 1 AS result", (err, result) => {
        if (err) {
            return res.status(500).json({
                message: "Database connection failed"
            });
        }

        res.json({
            message: "ShopEase MySQL Connected Successfully!",
            result
        });
    });
});

// Protected Test Route
const { verifyToken, verifyAdmin } = require("./middleware/authMiddleware");

app.get("/api/admin", verifyToken, verifyAdmin, (req, res) => {
    res.json({
        message: "Welcome Admin!"
    });
});

app.get("/api/user", verifyToken, (req, res) => {
    res.json({
        message: "Welcome User!"
    });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`ShopEase Server running at http://localhost:${PORT}`);
});