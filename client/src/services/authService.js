import api from './api';

// Register user
const register = async (userData) => {
  try {
    console.log('Preparing registration request with data:', userData);
    
    // Basic client-side validation
    if (!userData.name || !userData.email || !userData.password || !userData.phone) {
      throw new Error('All fields are required');
    }

    console.log('Sending registration request to /users/register');
    const response = await api.post('/users/register', userData, {
      headers: {
        'Content-Type': 'application/json',
      }
    });
    
    console.log('Registration response received:', response);
    
    if (response.data && response.data.token) {
      console.log('Registration successful, storing token and user data');
      const { token, user } = response.data;
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user || {}));
      
      // Return the user data with the token
      return { ...user, token };
    }
    
    return response.data;
  } catch (error) {
    console.error('Registration error details:', {
      message: error.message,
      response: error.response?.data,
      status: error.response?.status,
      statusText: error.response?.statusText,
      config: {
        url: error.config?.url,
        method: error.config?.method,
        data: error.config?.data
      }
    });
    
    // Extract error message from response or use a default message
    const errorMessage = error.response?.data?.message || 
      error.response?.data?.error || 
      error.message || 
      'Registration failed. Please try again.';
    
    // Create a new error with the extracted message
    const registrationError = new Error(errorMessage);
    registrationError.response = error.response;
    registrationError.details = error.response?.data;
    
    throw registrationError;
  }
};

// Login user
const login = async (email, password, requestedRole = null) => {
  try {
    console.log('Attempting login with:', { email, requestedRole });
    
    // First, authenticate the user with the provided credentials
    const response = await api.post('/users/login', { 
      email, 
      password
    });
    
    console.log('Login response:', response.data);
    
    if (response.data.token && response.data.user) {
      const { token, user } = response.data;
      
      // Check if the user is trying to access a role they don't have
      if (requestedRole && user.role !== requestedRole) {
        throw new Error(`Access denied. This account does not have ${requestedRole} privileges.`);
      }
      
      // Store the authentication token
      localStorage.setItem('token', token);
      
      // Store the user data from the server response
      localStorage.setItem('user', JSON.stringify(user));
      console.log('User data stored:', user);
      
      // Return the response data
      return { 
        success: true,
        token,
        user
      };
    }
    
    throw new Error('Invalid response from server');
  } catch (error) {
    console.error('Login error:', {
      message: error.message,
      response: error.response?.data,
      status: error.response?.status
    });
    
    const errorMessage = error.response?.data?.message || 
                       error.response?.data?.error || 
                       error.message || 
                       'Login failed. Please check your credentials and try again.';
    
    throw new Error(errorMessage);
  }
};

// Logout user
const logout = async () => {
  try {
    await api.get('/users/logout');
  } catch (error) {
    console.error('Logout error:', error);
  } finally {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }
};

// Get current user from localStorage
const getCurrentUser = () => {
  const user = localStorage.getItem('user');
  return user ? JSON.parse(user) : null;
};

// Fetch complete user profile from server
const getProfile = async () => {
  try {
    const response = await api.get('/users/me');
    if (response.data && response.data.user) {
      const user = response.data.user;
      // Store updated user data
      localStorage.setItem('user', JSON.stringify(user));
      return user;
    }
    return null;
  } catch (error) {
    console.error('Error fetching profile:', error);
    return null;
  }
};

// Check if user is authenticated
const isAuthenticated = () => {
  return !!localStorage.getItem('token');
};

// Verify token validity
const verifyToken = async () => {
  try {
    const response = await api.get('/users/verify-token');
    return response.data.success;
  } catch (error) {
    console.error('Token verification failed:', error);
    // Clear invalid token
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    return false;
  }
};

export default {
  register,
  login,
  logout,
  getCurrentUser,
  verifyToken,
  getProfile,
  isAuthenticated,
};
