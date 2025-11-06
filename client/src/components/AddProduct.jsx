import React, { useState } from 'react';
import { Package, DollarSign, Calendar, FileText, Tag, Scale } from 'lucide-react';
import ImageUpload from './ImageUpload';

const AddProduct = ({ farmerEmail, onProductAdded }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    quantity: '',
    unit: 'kg',
    price: '',
    description: '',
    harvestDate: '',
    images: []
  });

  const [errors, setErrors] = useState({});

  const categories = [
    'Vegetables',
    'Fruits',
    'Grains',
    'Pulses',
    'Dairy',
    'Organic Produce',
    'Seeds',
    'Other'
  ];

  const units = ['kg', 'quintal', 'ton', 'pieces', 'dozen', 'liters'];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Product name is required';
    }

    if (!formData.category) {
      newErrors.category = 'Category is required';
    }

    if (!formData.quantity || formData.quantity <= 0) {
      newErrors.quantity = 'Valid quantity is required';
    }

    if (!formData.price || formData.price <= 0) {
      newErrors.price = 'Valid price is required';
    }

    if (!formData.harvestDate) {
      newErrors.harvestDate = 'Harvest date is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (!validateForm()) {
      setLoading(false);
      return;
    }

    try {
      // Create a simple object with the form data
      const productData = {
        name: formData.name.trim(),
        category: formData.category.trim(),
        quantity: parseFloat(formData.quantity),
        unit: formData.unit,
        price: parseFloat(formData.price),
        description: (formData.description || '').trim(),
        harvestDate: formData.harvestDate,
        status: 'available',
        images: []
      };

      // Create FormData object for file upload
      const formDataToSend = new FormData();
      
      // Append all form fields to FormData
      Object.keys(formData).forEach(key => {
        if (key !== 'images' && formData[key] !== undefined && formData[key] !== null) {
          formDataToSend.append(key, formData[key]);
        }
      });
      
      // Append images if they exist
      if (formData.images && formData.images.length > 0) {
        formData.images.slice(0, 3).forEach((image, index) => {
          if (image instanceof File) {
            formDataToSend.append('image', image); // Single file for backward compatibility
            formDataToSend.append('images', image); // Also add to images array
          }
        });
      }

      // Import the configured API client
      const api = (await import('../services/api')).default;

      // Send to server using the configured API client with FormData
      const response = await api.post('/products', formDataToSend, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

        // Reset form on success
        setFormData({
          name: '',
          category: '',
          quantity: '',
          unit: 'kg',
          price: '',
          description: '',
          harvestDate: '',
          images: []
        });
        
        alert('Product added successfully!');
        
        // Notify parent component
        if (onProductAdded) {
          onProductAdded();
        }
      } catch (error) {
        console.error("Error adding product:", error);
        let errorMessage = 'Failed to add product. Please try again.';
        
        if (error.response) {
          // The request was made and the server responded with a status code
          // that falls out of the range of 2xx
          if (error.response.data && error.response.data.error) {
            errorMessage = error.response.data.error;
          } else if (error.response.status === 400) {
            errorMessage = 'Validation error. Please check all fields and try again.';
          } else if (error.response.status === 401) {
            errorMessage = 'You need to be logged in to add a product.';
          } else if (error.response.status === 500) {
            errorMessage = 'Server error. Please try again later.';
          }
        } else if (error.request) {
          // The request was made but no response was received
          errorMessage = 'No response from server. Please check your connection.';
        }
        
        setError(errorMessage);
        alert(errorMessage);
      } finally {
        setLoading(false);
      }
    };

  return (
    <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-200">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Add New Product</h2>
        <p className="text-gray-600">List your produce for buyers to discover</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Product Name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Product Name <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <Package className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:outline-none ${
                errors.name ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-green-200'
              }`}
              placeholder="e.g., Fresh Tomatoes"
            />
          </div>
          {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
        </div>

        {/* Category */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Category <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <Tag className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <select
              name="category"
              value={formData.category}
              onChange={handleInputChange}
              className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:outline-none ${
                errors.category ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-green-200'
              }`}
            >
              <option value="">Select a category</option>
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
          {errors.category && <p className="text-red-500 text-xs mt-1">{errors.category}</p>}
        </div>

        {/* Quantity and Unit */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Quantity <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Scale className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="number"
                name="quantity"
                value={formData.quantity}
                onChange={handleInputChange}
                className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:outline-none ${
                  errors.quantity ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-green-200'
                }`}
                placeholder="100"
                step="0.01"
              />
            </div>
            {errors.quantity && <p className="text-red-500 text-xs mt-1">{errors.quantity}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Unit <span className="text-red-500">*</span>
            </label>
            <select
              name="unit"
              value={formData.unit}
              onChange={handleInputChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-200 focus:outline-none"
            >
              {units.map(unit => (
                <option key={unit} value={unit}>{unit}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Price */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Price per {formData.unit} (₹) <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="number"
              name="price"
              value={formData.price}
              onChange={handleInputChange}
              className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:outline-none ${
                errors.price ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-green-200'
              }`}
              placeholder="50"
              step="0.01"
            />
          </div>
          {errors.price && <p className="text-red-500 text-xs mt-1">{errors.price}</p>}
        </div>

        {/* Harvest Date */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Harvest/Available Date <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="date"
              name="harvestDate"
              value={formData.harvestDate}
              onChange={handleInputChange}
              className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:outline-none ${
                errors.harvestDate ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-green-200'
              }`}
            />
          </div>
          {errors.harvestDate && <p className="text-red-500 text-xs mt-1">{errors.harvestDate}</p>}
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Description (Optional)
          </label>
          <div className="relative">
            <FileText className="absolute left-3 top-3 text-gray-400 w-5 h-5" />
            <textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              rows="4"
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-200 focus:outline-none"
              placeholder="Additional details about your product..."
            />
          </div>
        </div>

        {/* Images */}
        <ImageUpload
          images={formData.images}
          onChange={(images) => setFormData(prev => ({ ...prev, images }))}
          maxImages={5}
          label="Product Images (Optional)"
        />

        {/* Submit Button */}
        <button
          type="submit"
          className="w-full py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-all shadow-lg hover:shadow-xl"
        >
          Add Product
        </button>
      </form>
    </div>
  );
};

export default AddProduct;
