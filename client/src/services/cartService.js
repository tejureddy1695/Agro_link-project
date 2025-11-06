import axios from 'axios';

const API_URL = 'http://localhost:5000/api/cart';

// Get user's cart
export const getCart = async (token) => {
  try {
    const response = await axios.get(API_URL, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  } catch (error) {
    console.error('Error getting cart:', error);
    throw error;
  }
};

// Add item to cart
export const addToCart = async (productId, quantity = 1, token) => {
  try {
    const response = await axios.post(
      API_URL,
      { productId, quantity },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return response.data;
  } catch (error) {
    console.error('Error adding to cart:', error);
    throw error;
  }
};

// Update cart item quantity
export const updateCartItem = async (itemId, quantity, token) => {
  try {
    const response = await axios.put(
      `${API_URL}/${itemId}`,
      { quantity },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return response.data;
  } catch (error) {
    console.error('Error updating cart item:', error);
    throw error;
  }
};

// Remove item from cart
export const removeFromCart = async (itemId, token) => {
  try {
    const response = await axios.delete(`${API_URL}/${itemId}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  } catch (error) {
    console.error('Error removing from cart:', error);
    throw error;
  }
};

// Clear cart
export const clearCart = async (token) => {
  try {
    const response = await axios.delete(API_URL, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  } catch (error) {
    console.error('Error clearing cart:', error);
    throw error;
  }
};
