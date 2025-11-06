const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add a product name'],
    trim: true
  },
  category: {
    type: String,
    required: [true, 'Please add a category'],
    enum: ['Vegetables', 'Fruits', 'Grains', 'Pulses', 'Dairy', 'Organic Produce', 'Seeds', 'Other']
  },
  quantity: {
    type: Number,
    required: [true, 'Please add quantity']
  },
  unit: {
    type: String,
    required: [true, 'Please add unit'],
    enum: ['kg', 'quintal', 'ton', 'pieces', 'dozen', 'liters']
  },
  price: {
    type: Number,
    required: [true, 'Please add price']
  },
  description: {
    type: String,
    default: ''
  },
  harvestDate: {
    type: Date,
    required: [true, 'Please add harvest date']
  },
  // Single image URL for backward compatibility
  image: {
    type: String,
    default: ''
  },
  // Array of image URLs
  images: [{
    type: String
  }],
  farmerEmail: {
    type: String,
    required: [true, 'Farmer email is required']
  },
  status: {
    type: String,
    enum: ['available', 'sold', 'removed'],
    default: 'available'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Product', productSchema);