import React, { useState, useEffect } from 'react';
import { Package, Search } from 'lucide-react';
import ProductCard from './ProductCard';
import EditProductModal from './EditProductModal';
import api from '../services/api';

const MyProducts = ({ farmerEmail }) => {
  const [products, setProducts] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const categories = ['all', 'Vegetables', 'Fruits', 'Grains', 'Pulses', 'Dairy', 'Organic Produce', 'Seeds', 'Other'];

  useEffect(() => {
    loadProducts();
  }, [farmerEmail]);

  const loadProducts = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await api.get(`/products/farmer/${farmerEmail}`);
      setProducts(response.data.data);
    } catch (error) {
      console.error("Error loading products:", error);
      setError(error.message);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const [editingProduct, setEditingProduct] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const handleEdit = (product) => {
    setEditingProduct(product);
    setIsEditModalOpen(true);
  };

  const handleSaveEdit = async (updatedProduct) => {
    try {
      const response = await api.put(`/products/${updatedProduct._id}`, updatedProduct);
      if (response.data.success) {
        loadProducts();
        setIsEditModalOpen(false);
        setEditingProduct(null);
        alert('Product updated successfully!');
      }
    } catch (error) {
      console.error("Error updating product:", error);
      alert('Failed to update product: ' + error.message);
    }
  };

  const handleCancelEdit = () => {
    setIsEditModalOpen(false);
    setEditingProduct(null);
  };

  const handleDelete = async (product) => {
    if (window.confirm(`Are you sure you want to delete "${product.name}"?`)) {
      try {
        const response = await api.delete(`/products/${product._id}`);
        if (response.data.success) {
          loadProducts();
          alert('Product deleted successfully!');
        }
      } catch (error) {
        console.error("Error deleting product:", error);
        alert('Failed to delete product: ' + error.message);
      }
    }
  };

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         product.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = filterCategory === 'all' || product.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-800">My Products</h2>
        <span className="px-4 py-2 bg-green-100 text-green-700 rounded-lg font-semibold">
          {products.length} Product{products.length !== 1 ? 's' : ''}
        </span>
      </div>

      {/* Search and Filter */}
      <div className="bg-white rounded-xl p-4 shadow-md border border-gray-200">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-200 focus:outline-none"
            />
          </div>

          {/* Category Filter */}
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-200 focus:outline-none"
          >
            {categories.map(cat => (
              <option key={cat} value={cat}>
                {cat === 'all' ? 'All Categories' : cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Loading and Error States */}
      {loading ? (
        <div className="bg-white rounded-xl p-12 text-center shadow-md border border-gray-200">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading products...</p>
        </div>
      ) : error ? (
        <div className="bg-white rounded-xl p-12 text-center shadow-md border border-gray-200">
          <div className="text-red-500 mb-4">⚠️</div>
          <h3 className="text-xl font-semibold text-gray-800 mb-2">Error Loading Products</h3>
          <p className="text-gray-600">{error}</p>
        </div>
      ) : filteredProducts.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map(product => (
            <ProductCard
              key={product._id}
              product={product}
              showActions={true}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl p-12 text-center shadow-md border border-gray-200">
          <Package className="w-16 h-16 mx-auto mb-4 text-gray-300" />
          <h3 className="text-xl font-semibold text-gray-800 mb-2">
            {products.length === 0 ? 'No Products Yet' : 'No Results Found'}
          </h3>
          <p className="text-gray-600 mb-4">
            {products.length === 0 
              ? 'Start by adding your first product to the marketplace'
              : 'Try adjusting your search or filter criteria'
            }
          </p>
        </div>
      )}

      {/* Edit Product Modal */}
      {isEditModalOpen && (
        <EditProductModal
          product={editingProduct}
          isOpen={isEditModalOpen}
          onSave={handleSaveEdit}
          onCancel={handleCancelEdit}
        />
      )}
    </div>
  );
};

export default MyProducts;
