import React, { useState, useEffect } from 'react';
import { User, Mail, Phone, MapPin, Lock, Sprout, ShoppingCart, Shield, Upload } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const SignUp = ({ onNavigate }) => {
  const [role, setRole] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    location: '',
    password: '',
    confirmPassword: '',
    acres: '',
    language: 'english',
    otpVerified: false,
    kycDocuments: {
      aadhar: null,
      pan: null,
      landOwnership: null
    },
    cropsGrown: [],
    farmingExperience: '',
    preferredProducts: []
  });

  const [errors, setErrors] = useState({});
  const [showOtpField, setShowOtpField] = useState(false);
  const [otp, setOtp] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [userCoordinates, setUserCoordinates] = useState(null);
  
  // Get user's geolocation
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserCoordinates({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
          });
        },
        (error) => {
          console.error("Error getting location:", error);
        }
      );
    }
  }, []);

  const handleRoleChange = (selectedRole) => {
    setRole(selectedRole);
    setErrors({});
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };
  
  // OTP verification functions
  const generateOTP = () => {
    // Generate a 6-digit OTP
    const newOtp = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedOtp(newOtp);
    setShowOtpField(true);
    // In a real app, this would be sent via SMS API
    alert(`Your OTP is: ${newOtp} (In production, this would be sent via SMS)`);
  };
  
  const verifyOTP = () => {
    if (otp === generatedOtp) {
      setFormData(prev => ({ ...prev, otpVerified: true }));
      alert("Phone number verified successfully!");
    } else {
      alert("Invalid OTP. Please try again.");
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    } else if (!/^\d{10}$/.test(formData.phone.replace(/\D/g, ''))) {
      newErrors.phone = 'Phone number must be 10 digits';
    } else if (!formData.otpVerified) {
      newErrors.phone = 'Phone number must be verified with OTP';
    }

    if (!formData.location.trim()) {
      newErrors.location = 'Location is required';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    if (role === 'farmer' && !formData.acres.trim()) {
      newErrors.acres = 'Land acreage is required';
    } else if (role === 'farmer' && isNaN(formData.acres)) {
      newErrors.acres = 'Please enter a valid number';
    }
    
    if (role === 'farmer' && !formData.farmingExperience) {
      newErrors.farmingExperience = 'Farming experience is required';
    }
    
    if (role === 'farmer' && formData.cropsGrown.length === 0) {
      newErrors.cropsGrown = 'Please select at least one crop';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const navigate = useNavigate();
  const { register } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!role) {
      setErrors(prev => ({ ...prev, role: 'Please select a role (Farmer, Buyer, or Admin)' }));
      return;
    }

    if (validateForm()) {
      setIsSubmitting(true);
      try {
        const submissionData = {
          role,
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          location: formData.location,
          password: formData.password,
          language: formData.language,
          ...(role === 'farmer' && { 
            acres: formData.acres,
            cropsGrown: formData.cropsGrown,
            farmingExperience: formData.farmingExperience
          }),
          ...(role === 'buyer' && {
            preferredProducts: formData.preferredProducts
          }),
          kycStatus: 'pending',
          kycDocuments: formData.kycDocuments,
          geoLocation: userCoordinates
        };

        // Register user with the backend through AuthContext
        await register(submissionData);
        
        // Navigation will be handled by the AuthContext after successful registration
      } catch (error) {
        console.error('Registration error:', error);
        setErrors(prev => ({ ...prev, form: error.message || 'Registration failed. Please try again.' }));
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-2xl p-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Join AgroLink</h1>
          <p className="text-gray-600">Connect farmers and buyers seamlessly</p>
        </div>

        {/* Role Selection */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Select Your Role <span className="text-red-500">*</span>
          </label>
          <div className="grid grid-cols-3 gap-3">
            <button
              type="button"
              onClick={() => handleRoleChange('farmer')}
              className={`p-4 rounded-xl border-2 transition-all duration-200 flex flex-col items-center gap-2 ${
                role === 'farmer'
                  ? 'border-green-500 bg-green-50 shadow-md'
                  : 'border-gray-200 hover:border-green-300 hover:bg-green-50/50'
              }`}
            >
              <Sprout className={`w-8 h-8 ${role === 'farmer' ? 'text-green-600' : 'text-gray-400'}`} />
              <span className={`font-semibold ${role === 'farmer' ? 'text-green-700' : 'text-gray-600'}`}>
                Farmer
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleRoleChange('buyer')}
              className={`p-4 rounded-xl border-2 transition-all duration-200 flex flex-col items-center gap-2 ${
                role === 'buyer'
                  ? 'border-blue-500 bg-blue-50 shadow-md'
                  : 'border-gray-200 hover:border-blue-300 hover:bg-blue-50/50'
              }`}
            >
              <ShoppingCart className={`w-8 h-8 ${role === 'buyer' ? 'text-blue-600' : 'text-gray-400'}`} />
              <span className={`font-semibold ${role === 'buyer' ? 'text-blue-700' : 'text-gray-600'}`}>
                Buyer
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleRoleChange('admin')}
              className={`p-4 rounded-xl border-2 transition-all duration-200 flex flex-col items-center gap-2 ${
                role === 'admin'
                  ? 'border-purple-500 bg-purple-50 shadow-md'
                  : 'border-gray-200 hover:border-purple-300 hover:bg-purple-50/50'
              }`}
            >
              <Shield className={`w-8 h-8 ${role === 'admin' ? 'text-purple-600' : 'text-gray-400'}`} />
              <span className={`font-semibold ${role === 'admin' ? 'text-purple-700' : 'text-gray-600'}`}>
                Admin
              </span>
            </button>
          </div>
        </div>

        {/* Form */}
        {role && (
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Language Preference */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Language Preference
              </label>
              <select
                name="language"
                value={formData.language}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
              >
                <option value="english">English</option>
                <option value="hindi">Hindi</option>
                <option value="marathi">Marathi</option>
                <option value="gujarati">Gujarati</option>
                <option value="punjabi">Punjabi</option>
                <option value="tamil">Tamil</option>
                <option value="telugu">Telugu</option>
              </select>
            </div>
            
            {/* Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Full Name <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:outline-none ${
                    errors.name ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-green-200'
                  }`}
                  placeholder="Enter your full name"
                />
              </div>
              {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email Address <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:outline-none ${
                    errors.email ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-green-200'
                  }`}
                  placeholder="your.email@example.com"
                />
              </div>
              {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
            </div>

            {/* Phone */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Phone Number <span className="text-red-500">*</span>
              </label>
              <div className="flex space-x-2">
                <div className="relative flex-grow">
                  <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:outline-none ${
                      errors.phone ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-green-200'
                    }`}
                    placeholder="1234567890"
                  />
                </div>
                <button
                  type="button"
                  onClick={generateOTP}
                  disabled={formData.otpVerified || !formData.phone || formData.phone.length !== 10}
                  className={`px-3 py-2 rounded-md text-sm font-medium ${
                    formData.otpVerified
                      ? 'bg-green-100 text-green-800 cursor-not-allowed'
                      : 'bg-blue-600 text-white hover:bg-blue-700'
                  }`}
                >
                  {formData.otpVerified ? 'Verified' : 'Get OTP'}
                </button>
              </div>
              {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
              
              {/* OTP Verification */}
              {showOtpField && !formData.otpVerified && (
                <div className="mt-2">
                  <div className="flex space-x-2">
                    <input
                      type="text"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500"
                      placeholder="Enter 6-digit OTP"
                      maxLength={6}
                    />
                    <button
                      type="button"
                      onClick={verifyOTP}
                      className="px-3 py-2 bg-green-600 text-white rounded-md text-sm font-medium hover:bg-green-700"
                    >
                      Verify
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Location */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Location <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleInputChange}
                  className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:outline-none ${
                    errors.location ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-green-200'
                  }`}
                  placeholder="City, State"
                />
              </div>
              {errors.location && <p className="text-red-500 text-xs mt-1">{errors.location}</p>}
            </div>

            {/* Farmer-specific fields */}
            {role === 'farmer' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Land Area (Acres) <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Sprout className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="number"
                      name="acres"
                      value={formData.acres}
                      onChange={handleInputChange}
                      className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:outline-none ${
                        errors.acres ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-green-200'
                      }`}
                      placeholder="Enter land area in acres"
                      step="0.01"
                      min="0"
                    />
                  </div>
                  {errors.acres && <p className="text-red-500 text-xs mt-1">{errors.acres}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Farming Experience (Years) <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      name="farmingExperience"
                      value={formData.farmingExperience}
                      onChange={handleInputChange}
                      className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:outline-none ${
                        errors.farmingExperience ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-green-200'
                      }`}
                      placeholder="Enter years of farming experience"
                      min="0"
                    />
                  </div>
                  {errors.farmingExperience && <p className="text-red-500 text-xs mt-1">{errors.farmingExperience}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Crops Grown <span className="text-red-500">*</span>
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {['Wheat', 'Rice', 'Corn', 'Soybean', 'Cotton', 'Sugarcane', 'Vegetables', 'Fruits', 'Pulses', 'Oilseeds'].map(crop => (
                      <div key={crop} className="flex items-center">
                        <input
                          type="checkbox"
                          id={`crop-${crop}`}
                          checked={formData.cropsGrown.includes(crop)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setFormData(prev => ({
                                ...prev,
                                cropsGrown: [...prev.cropsGrown, crop]
                              }));
                            } else {
                              setFormData(prev => ({
                                ...prev,
                                cropsGrown: prev.cropsGrown.filter(c => c !== crop)
                              }));
                            }
                            // Clear error when user selects a crop
                            if (errors.cropsGrown) {
                              setErrors(prev => ({
                                ...prev,
                                cropsGrown: ''
                              }));
                            }
                          }}
                          className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                        />
                        <label htmlFor={`crop-${crop}`} className="ml-2 text-sm text-gray-700">
                          {crop}
                        </label>
                      </div>
                    ))}
                  </div>
                  {errors.cropsGrown && <p className="text-red-500 text-xs mt-1">{errors.cropsGrown}</p>}
                </div>
              </>
            )}

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Password <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:outline-none ${
                    errors.password ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-green-200'
                  }`}
                  placeholder="Create a password"
                />
              </div>
              {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
            </div>

            {/* Confirm Password */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Confirm Password <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="password"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleInputChange}
                  className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:outline-none ${
                    errors.confirmPassword ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-green-200'
                  }`}
                  placeholder="Re-enter your password"
                />
              </div>
              {errors.confirmPassword && <p className="text-red-500 text-xs mt-1">{errors.confirmPassword}</p>}
            </div>

            {/* KYC Documents */}
            <div className="mt-6">
              <h3 className="text-lg font-medium text-gray-900 mb-3">KYC Documents</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Aadhar Card
                  </label>
                  <div className="flex items-center">
                    <input
                      type="file"
                      id="aadhar"
                      className="hidden"
                      accept="image/*,.pdf"
                      onChange={(e) => {
                        if (e.target.files[0]) {
                          setFormData(prev => ({
                            ...prev,
                            kycDocuments: {
                              ...prev.kycDocuments,
                              aadhar: e.target.files[0].name
                            }
                          }));
                        }
                      }}
                    />
                    <label
                      htmlFor="aadhar"
                      className="flex items-center px-4 py-2 bg-white border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 cursor-pointer"
                    >
                      <Upload className="mr-2 h-4 w-4" />
                      Upload
                    </label>
                    <span className="ml-3 text-sm text-gray-500">
                      {formData.kycDocuments.aadhar ? formData.kycDocuments.aadhar : 'No file chosen'}
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    PAN Card
                  </label>
                  <div className="flex items-center">
                    <input
                      type="file"
                      id="pan"
                      className="hidden"
                      accept="image/*,.pdf"
                      onChange={(e) => {
                        if (e.target.files[0]) {
                          setFormData(prev => ({
                            ...prev,
                            kycDocuments: {
                              ...prev.kycDocuments,
                              pan: e.target.files[0].name
                            }
                          }));
                        }
                      }}
                    />
                    <label
                      htmlFor="pan"
                      className="flex items-center px-4 py-2 bg-white border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 cursor-pointer"
                    >
                      <Upload className="mr-2 h-4 w-4" />
                      Upload
                    </label>
                    <span className="ml-3 text-sm text-gray-500">
                      {formData.kycDocuments.pan ? formData.kycDocuments.pan : 'No file chosen'}
                    </span>
                  </div>
                </div>

                {role === 'farmer' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Land Ownership Proof
                    </label>
                    <div className="flex items-center">
                      <input
                        type="file"
                        id="landOwnership"
                        className="hidden"
                        accept="image/*,.pdf"
                        onChange={(e) => {
                          if (e.target.files[0]) {
                            setFormData(prev => ({
                              ...prev,
                              kycDocuments: {
                                ...prev.kycDocuments,
                                landOwnership: e.target.files[0].name
                              }
                            }));
                          }
                        }}
                      />
                      <label
                        htmlFor="landOwnership"
                        className="flex items-center px-4 py-2 bg-white border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 cursor-pointer"
                      >
                        <Upload className="mr-2 h-4 w-4" />
                        Upload
                      </label>
                      <span className="ml-3 text-sm text-gray-500">
                        {formData.kycDocuments.landOwnership ? formData.kycDocuments.landOwnership : 'No file chosen'}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className={`w-full py-3 rounded-lg text-white font-semibold transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed ${
                role === 'farmer'
                  ? 'bg-green-600 hover:bg-green-700'
                  : role === 'buyer'
                  ? 'bg-blue-600 hover:bg-blue-700'
                  : 'bg-purple-600 hover:bg-purple-700'
              }`}
            >
              {isSubmitting ? 'Creating Account...' : `Sign Up as ${role ? role.charAt(0).toUpperCase() + role.slice(1) : 'User'}`}
            </button>
            
            {errors.form && (
              <div className="mt-4 p-3 bg-red-50 text-red-600 rounded-lg text-sm">
                {errors.form}
              </div>
            )}
          </form>
        )}

        {/* Footer */}
        <div className="mt-6 text-center text-sm text-gray-600">
          Already have an account?{' '}
          <Link
            to="/login"
            className="text-green-600 hover:text-green-700 font-semibold"
          >
            Log In
          </Link>
        </div>
      </div>
    </div>
  );
};

export default SignUp;
