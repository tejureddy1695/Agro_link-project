const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const User = require('../models/User');
const Product = require('../models/Product');

// @route   GET /api/wishlist/check
// @desc    Check if product is in user's wishlist
// @access  Private
router.get('/check', protect, async (req, res) => {
    try {
        const { productId } = req.query;
        if (!productId) {
            return res.status(400).json({ success: false, error: 'Product ID is required' });
        }

        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({ success: false, error: 'User not found' });
        }

        const isInWishlist = user.wishlist.some(id => id.toString() === productId);
        res.json({ success: true, isInWishlist });
    } catch (error) {
        console.error('Error checking wishlist:', error);
        res.status(500).json({ success: false, error: 'Server error' });
    }
});

// @route   POST /api/wishlist/toggle
// @desc    Toggle product in user's wishlist
// @access  Private
router.post('/toggle', protect, async (req, res) => {
    try {
        const { productId } = req.body;
        if (!productId) {
            return res.status(400).json({ success: false, error: 'Product ID is required' });
        }

        const product = await Product.findById(productId);
        if (!product) {
            return res.status(404).json({ success: false, error: 'Product not found' });
        }

        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({ success: false, error: 'User not found' });
        }

        const productIndex = user.wishlist.findIndex(id => id.toString() === productId);
        let isInWishlist;

        if (productIndex === -1) {
            user.wishlist.push(productId);
            isInWishlist = true;
        } else {
            user.wishlist.splice(productIndex, 1);
            isInWishlist = false;
        }

        await user.save();
        res.json({ success: true, isInWishlist, wishlist: user.wishlist });
    } catch (error) {
        console.error('Error toggling wishlist:', error);
        res.status(500).json({ success: false, error: 'Server error' });
    }
});

// @route   GET /api/wishlist
// @desc    Get user's wishlist
// @access  Private
router.get('/', protect, async (req, res) => {
    try {
        const user = await User.findById(req.user.id).populate('wishlist');
        if (!user) {
            return res.status(404).json({ success: false, error: 'User not found' });
        }
        res.json({ success: true, wishlist: user.wishlist });
    } catch (error) {
        console.error('Error getting wishlist:', error);
        res.status(500).json({ success: false, error: 'Server error' });
    }
});

module.exports = router;
