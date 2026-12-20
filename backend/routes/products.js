const express = require("express");
const router = express.Router();

const db = require("../db");
const { verifyToken, verifyAdmin } = require("../middleware/authMiddleware");

// 1. GET ALL PRODUCTS
router.get("/", (req, res) => {
    db.query("SELECT * FROM products ORDER BY id DESC", (err, result) => {
        if (err) {
            return res.status(500).json({ message: "Database error" });
        }

        res.json(result);
    });
});

// 2. GET SINGLE PRODUCT
router.get("/:id", (req, res) => {
    const { id } = req.params;

    db.query("SELECT * FROM products WHERE id = ?", [id], (err, result) => {
        if (err) {
            return res.status(500).json({ message: "Database error" });
        }

        if (result.length === 0) {
            return res.status(404).json({ message: "Product not found" });
        }

        res.json(result[0]);
    });
});

// 3. ADD PRODUCT (ADMIN)
router.post("/", verifyToken, verifyAdmin, (req, res) => {
    const { name, description, price, image, category, stock } = req.body;

    if (!name || price == null || Number(price) < 0 ||
        stock == null || !Number.isInteger(Number(stock)) ||
        Number(stock) < 0) {
        return res.status(400).json({
            message: "Valid name, price and stock are required"
        });
    }

    const sql = `
        INSERT INTO products
        (name, description, price, image, category, stock)
        VALUES (?, ?, ?, ?, ?, ?)
    `;

    db.query(
        sql,
        [name, description || "", price, image || "", category || "", stock],
        (err, result) => {
            if (err) {
                return res.status(500).json({ message: "Product creation failed" });
            }

            res.status(201).json({
                message: "Product added successfully!",
                productId: result.insertId
            });
        }
    );
});

// 4. UPDATE PRODUCT (ADMIN)
router.put("/:id", verifyToken, verifyAdmin, (req, res) => {
    const { name, description, price, image, category, stock } = req.body;
    const { id } = req.params;

    if (!name || price == null || Number(price) < 0 ||
        stock == null || !Number.isInteger(Number(stock)) ||
        Number(stock) < 0) {
        return res.status(400).json({
            message: "Valid name, price and stock are required"
        });
    }

    const sql = `
        UPDATE products
        SET name=?, description=?, price=?, image=?, category=?, stock=?
        WHERE id=?
    `;

    db.query(
        sql,
        [name, description || "", price, image || "", category || "", stock, id],
        (err, result) => {
            if (err) {
                return res.status(500).json({ message: "Update failed" });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({ message: "Product not found" });
            }

            res.json({ message: "Product updated successfully!" });
        }
    );
});

// 5. DELETE PRODUCT (ADMIN)
router.delete("/:id", verifyToken, verifyAdmin, (req, res) => {
    const { id } = req.params;

    db.query("DELETE FROM products WHERE id=?", [id], (err, result) => {
        if (err) {
            return res.status(500).json({
                message: "Delete failed. Product may be linked to an order."
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Product not found" });
        }

        res.json({ message: "Product deleted successfully!" });
    });
});

module.exports = router;