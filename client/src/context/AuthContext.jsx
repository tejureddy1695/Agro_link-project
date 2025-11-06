import React, { createContext, useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import authService from '../services/authService';

const AuthContext = createContext();

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Verify token periodically
  useEffect(() => {
    const verifyToken = async () => {
      try {
        const isValid = await authService.verifyToken();
        if (!isValid) {
          // Token is invalid, log the user out
          await logout();
        }
      } catch (error) {
        console.error('Token verification failed:', error);
        await logout();
      }
    };

    // Verify token every 5 minutes
    const interval = setInterval(verifyToken, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  // Check for existing session on initial load
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const user = await authService.getCurrentUser();
        if (user) {
          // Verify token before setting user
          const isValid = await authService.verifyToken();
          if (!isValid) {
            throw new Error('Invalid token');
          }
          setCurrentUser(user);
          
          // If phone or location is missing, fetch complete profile from server
          if ((!user.phone || !user.location) && user.id) {
            try {
              const fullUser = await authService.getProfile();
              if (fullUser) {
                setCurrentUser(fullUser);
              }
            } catch (error) {
              console.error('Error fetching profile:', error);
            }
          }
        }
      } catch (error) {
        console.error('Auth check failed:', error);
        setCurrentUser(null);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  // Update user data
  const updateUser = async (userData) => {
    try {
      setCurrentUser(prevUser => ({
        ...prevUser,
        ...userData
      }));
      
      // Update user data in localStorage
      const currentUserData = JSON.parse(localStorage.getItem('user') || '{}');
      const updatedUser = { ...currentUserData, ...userData };
      localStorage.setItem('user', JSON.stringify(updatedUser));
      
      return updatedUser;
    } catch (error) {
      console.error('Error updating user:', error);
      throw error;
    }
  };

  // Register a new user
  const register = async (userData) => {
    try {
      console.log('Attempting to register with data:', userData);
      const user = await authService.register(userData);
      
      if (user) {
        console.log('Registration successful, setting current user:', user);
        setCurrentUser(user);
        
        // Store user data in localStorage
        localStorage.setItem('user', JSON.stringify(user));
        
        // Redirect based on user role
        if (user.role) {
          console.log('Redirecting to dashboard for role:', user.role);
          switch (user.role.toLowerCase()) {
            case 'farmer':
              navigate('/farmer-dashboard');
              break;
            case 'buyer':
              navigate('/buyer-dashboard');
              break;
            case 'admin':
              navigate('/admin-dashboard');
              break;
            default:
              navigate('/');
          }
          return user;
        }
      }
      
      return user;
    } catch (error) {
      console.error('Registration failed:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
        data: error.response?.data
      });
      
      // Extract a user-friendly error message
      let errorMessage = 'Registration failed. Please try again.';
      
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      throw new Error(errorMessage);
    }
  };

  // Login user
  const login = async (email, password, role = null) => {
    try {
      console.log('AuthContext login called with:', { email, role });
      
      // Call authService.login with the selected role
      const response = await authService.login(email, password, role);
      
      // Extract user from response (authService returns { success, token, user })
      const user = response?.user || response;
      
      if (user) {
        // Verify the user's role matches what they're trying to log in as
        if (role && user.role.toLowerCase() !== role.toLowerCase()) {
          throw new Error(`You don't have permission to log in as a ${role}.`);
        }
        
        setCurrentUser(user);
        
        // Store user data in localStorage
        localStorage.setItem('user', JSON.stringify(user));
        
        // Redirect based on user role
        if (user.role) {
          console.log('Redirecting to dashboard for role:', user.role);
          let redirectPath = '/';
          switch (user.role.toLowerCase()) {
            case 'farmer':
              redirectPath = '/farmer-dashboard';
              break;
            case 'buyer':
              redirectPath = '/buyer-dashboard';
              break;
            case 'admin':
              redirectPath = '/admin-dashboard';
              break;
            default:
              redirectPath = '/';
          }
          console.log('Navigating to:', redirectPath);
          // Use both navigate and window.location as fallback
          navigate(redirectPath, { replace: true });
          // Force navigation if navigate doesn't work
          setTimeout(() => {
            if (window.location.pathname === '/login' || window.location.pathname === '/') {
              window.location.href = redirectPath;
            }
          }, 100);
        } else {
          console.warn('User role not found, navigating to home');
          navigate('/', { replace: true });
        }
      }
      
      return user;
    } catch (error) {
      console.error('Login failed:', error);
      throw error;
    }
  };

  // Logout user
  const logout = async () => {
    try {
      // Clear auth service data first
      await authService.logout();
      
      // Clear local storage
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      
      // Reset current user state
      setCurrentUser(null);
      
      // Navigate to login page
      navigate('/login');
      
      // Force a full page reload to ensure all application state is reset
      window.location.reload();
    } catch (error) {
      console.error('Logout failed:', error);
      // Even if there's an error, we should still clear local storage and reset state
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      setCurrentUser(null);
      navigate('/login');
    }
  };

  const value = {
    currentUser,
    login,
    logout,
    register,
    updateUser,
    isAuthenticated: !!currentUser
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}
