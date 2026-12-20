const express = require("express");
const router = express.Router();

const db = require("../db");
const { verifyToken } = require("../middleware/authMiddleware");

// 1. ADD PRODUCT TO CART
router.post("/add", verifyToken, (req, res) => {
    const { product_id, quantity } = req.body;
    const user_id = req.user.id;

    if (!product_id || !Number.isInteger(quantity) || quantity <= 0) {
        return res.status(400).json({
            message: "Valid product ID and quantity are required"
        });
    }

    db.query(
        "SELECT * FROM products WHERE id = ?",
        [product_id],
        (err, products) => {
            if (err) {
                return res.status(500).json({ message: "Database error" });
            }

            if (products.length === 0) {
                return res.status(404).json({ message: "Product not found" });
            }

            if (products[0].stock < quantity) {
                return res.status(400).json({
                    message: "Insufficient stock"
                });
            }

            const sql = `
                INSERT INTO cart (user_id, product_id, quantity)
                VALUES (?, ?, ?)
                ON DUPLICATE KEY UPDATE quantity = quantity + ?
            `;

            db.query(
                sql,
                [user_id, product_id, quantity, quantity],
                (err) => {
                    if (err) {
                        return res.status(500).json({
                            message: "Failed to add product to cart"
                        });
                    }

                    res.json({
                        message: "Product added to cart successfully!"
                    });
                }
            );
        }
    );
});
// 2. VIEW USER CART
router.get("/", verifyToken, (req, res) => {
    const user_id = req.user.id;

    const sql = `
        SELECT
            cart.id AS id,
            products.id AS product_id,
            products.name,
            products.description,
            products.price,
            products.image,
            cart.quantity,
            (products.price * cart.quantity) AS subtotal
        FROM cart
        JOIN products ON cart.product_id = products.id
        WHERE cart.user_id = ?
    `;

    db.query(sql, [user_id], (err, result) => {
        if (err) {
            return res.status(500).json({
                message: "Failed to fetch cart"
            });
        }

        res.json(result);
    });
});

// 3. UPDATE CART QUANTITY
router.put("/update/:id", verifyToken, (req, res) => {
    const { quantity } = req.body;
    const cart_id = req.params.id;
    const user_id = req.user.id;

    if (!Number.isInteger(quantity) || quantity <= 0) {
        return res.status(400).json({
            message: "Valid quantity is required"
        });
    }

    const sql = `
        UPDATE cart
        SET quantity = ?
        WHERE id = ? AND user_id = ?
    `;

    db.query(sql, [quantity, cart_id, user_id], (err, result) => {
        if (err) {
            return res.status(500).json({
                message: "Failed to update cart"
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Cart item not found"
            });
        }

        res.json({
            message: "Cart quantity updated successfully!"
        });
    });
});

// 4. REMOVE PRODUCT FROM CART
router.delete("/remove/:id", verifyToken, (req, res) => {
    const cart_id = req.params.id;
    const user_id = req.user.id;

    const sql = `
        DELETE FROM cart
        WHERE id = ? AND user_id = ?
    `;

    db.query(sql, [cart_id, user_id], (err, result) => {
        if (err) {
            return res.status(500).json({
                message: "Failed to remove product from cart"
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Cart item not found"
            });
        }

        res.json({
            message: "Product removed from cart successfully!"
        });
    });
});

module.exports = router;