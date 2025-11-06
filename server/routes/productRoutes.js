const express = require('express');
const router = express.Router();
const {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  getFarmerProducts
} = require('../controllers/productController');
const { protect } = require('../middleware/auth');
const uploadProductImage = require('../middleware/fileUpload');

// Serve static files from uploads directory
router.use('/uploads', express.static('public/uploads'));

// Get all products or create new product
router.route('/')
  .get(getProducts)
  .post(protect, (req, res, next) => {
    uploadProductImage(req, res, function(err) {
      if (err) {
        return res.status(400).json({ 
          success: false, 
          message: err.message || 'Error uploading file' 
        });
      }
      createProduct(req, res, next);
    });
  });

// Get, update, or delete a specific product
router.route('/:id')
  .get(getProduct)
  .put(protect, (req, res, next) => {
    uploadProductImage(req, res, function(err) {
      if (err) {
        return res.status(400).json({ 
          success: false, 
          message: err.message || 'Error uploading file' 
        });
      }
      updateProduct(req, res, next);
    });
  })
  .delete(protect, deleteProduct);

// Get all products for a specific farmer
router.route('/farmer/:email')
  .get(protect, getFarmerProducts);

module.exports = router;