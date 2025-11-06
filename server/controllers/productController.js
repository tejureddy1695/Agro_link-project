const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middleware/async');
const Product = require('../models/Product');

// @desc    Get all products
// @route   GET /api/products
// @access  Public
exports.getProducts = asyncHandler(async (req, res, next) => {
  try {
    console.log('Fetching all available products...');
    
    // Find all available products and sort by creation date (newest first)
    const products = await Product.find({ status: 'available' })
      .sort({ createdAt: -1 });
    
    console.log(`Found ${products.length} products`);
    
    // Log the first product for debugging (if any)
    if (products.length > 0) {
      console.log('Sample product:', {
        id: products[0]._id,
        name: products[0].name,
        status: products[0].status,
        images: products[0].images
      });
    }
    
    res.status(200).json({
      success: true,
      count: products.length,
      data: products
    });
  } catch (error) {
    console.error('Error in getProducts:', error);
    next(error);
  }
});

// @desc    Get single product
// @route   GET /api/products/:id
// @access  Public
exports.getProduct = asyncHandler(async (req, res, next) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    return next(new ErrorResponse(`Product not found with id of ${req.params.id}`, 404));
  }
  res.status(200).json({
    success: true,
    data: product
  });
});

// @desc    Create new product
// @route   POST /api/products
// @access  Private (Farmers only)
exports.createProduct = asyncHandler(async (req, res, next) => {
  try {
    console.log('=== CREATE PRODUCT REQUEST ===');
    console.log('Request body:', JSON.stringify(req.body, null, 2));
    console.log('Uploaded file:', req.file ? {
      originalname: req.file.originalname,
      mimetype: req.file.mimetype,
      size: `${(req.file.size / 1024).toFixed(2)} KB`
    } : 'No file uploaded');

    // Validate required fields
    const requiredFields = ['name', 'description', 'price', 'quantity', 'category'];
    const missingFields = requiredFields.filter(field => !req.body[field]);
    
    if (missingFields.length > 0) {
      return next(new ErrorResponse(`Missing required fields: ${missingFields.join(', ')}`, 400));
    }

    // Ensure user is authenticated and has farmer role
    if (!req.user || req.user.role !== 'farmer') {
      return next(new ErrorResponse('Only farmers can create products', 403));
    }

    // Prepare product data
    const productData = {
      ...req.body,
      user: req.user.id,
      farmerEmail: req.user.email,
      status: 'available' // Ensure status is set
    };

    // Handle file upload
    if (req.file) {
      try {
        // Validate file type
        const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
        if (!allowedTypes.includes(req.file.mimetype)) {
          return next(new ErrorResponse('Invalid file type. Only JPG, PNG, and WebP are allowed', 400));
        }

        // Validate file size (max 5MB)
        const maxSize = 5 * 1024 * 1024; // 5MB
        if (req.file.size > maxSize) {
          return next(new ErrorResponse('File size too large. Maximum size is 5MB', 400));
        }

        // Create relative URL for the image
        const imageUrl = `/uploads/${req.file.filename}`;
        
        // Set both image and images fields
        productData.image = imageUrl;
        productData.images = [imageUrl];
        
        console.log('Image processed successfully:', {
          originalname: req.file.originalname,
          filename: req.file.filename,
          path: imageUrl
        });
      } catch (error) {
        console.error('Error processing file upload:', error);
        return next(new ErrorResponse('Error processing image upload', 500));
      }
    }

    // Validate price and quantity are positive numbers
    if (productData.price <= 0 || productData.quantity <= 0) {
      return next(new ErrorResponse('Price and quantity must be greater than 0', 400));
    }

    // Create product
    console.log('Creating product with data:', JSON.stringify(productData, null, 2));
    const product = await Product.create(productData);
    
    console.log('Product created successfully:', {
      id: product._id,
      name: product.name,
      price: product.price,
      status: product.status
    });
    
    res.status(201).json({
      success: true,
      data: product
    });

  } catch (error) {
    console.error('Error in createProduct:', {
      name: error.name,
      message: error.message,
      stack: error.stack,
      code: error.code
    });

    // Handle validation errors
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(val => val.message);
      return res.status(400).json({
        success: false,
        error: messages.length > 0 ? messages : 'Validation error occurred'
      });
    }
    
    // Handle duplicate key errors
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern)[0];
      return res.status(400).json({
        success: false,
        error: `Product with this ${field} already exists`
      });
    }
    
    // Handle other errors
    res.status(500).json({
      success: false,
      error: 'Server Error: ' + (process.env.NODE_ENV === 'development' ? error.message : 'Internal server error')
    });
  }
});

// @desc    Update product
// @route   PUT /api/products/:id
// @access  Private (Farmers only)
exports.updateProduct = asyncHandler(async (req, res, next) => {
  let product = await Product.findById(req.params.id);

  if (!product) {
    return next(new ErrorResponse(`Product not found with id of ${req.params.id}`, 404));
  }

  // Make sure user is product owner
  if (product.farmerEmail !== req.user.email && req.user.role !== 'admin') {
    return next(new ErrorResponse(`User ${req.user.email} is not authorized to update this product`, 401));
  }

  product = await Product.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  });

  res.status(200).json({
    success: true,
    data: product
  });
});

// @desc    Delete product
// @route   DELETE /api/products/:id
// @access  Private (Farmers only)
exports.deleteProduct = asyncHandler(async (req, res, next) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    return next(new ErrorResponse(`Product not found with id of ${req.params.id}`, 404));
  }

  // Make sure user is product owner or admin
  if (product.farmerEmail !== req.user.email && req.user.role !== 'admin') {
    return next(new ErrorResponse(`User ${req.user.email} is not authorized to delete this product`, 401));
  }

  // Use findByIdAndDelete which is the recommended way to delete a document by ID
  await Product.findByIdAndDelete(req.params.id);

  res.status(200).json({
    success: true,
    data: {}
  });
});

// @desc    Get farmer's products
// @route   GET /api/products/farmer/:email
// @access  Public
exports.getFarmerProducts = asyncHandler(async (req, res, next) => {
  const products = await Product.find({ 
    farmerEmail: req.params.email,
    status: 'available'
  });

  res.status(200).json({
    success: true,
    count: products.length,
    data: products
  });
});