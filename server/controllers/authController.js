const User = require('../models/User');
const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middleware/async');
const sendEmail = require('../utils/sendEmail');
const crypto = require('crypto');

// @desc    Register user
// @route   POST /api/users/register
// @access  Public
exports.register = asyncHandler(async (req, res, next) => {
    try {
        // Check if MongoDB is connected
        const mongoose = require('mongoose');
        if (mongoose.connection.readyState !== 1) {
            return next(new ErrorResponse('Database connection not available. Please check your MongoDB connection.', 503));
        }
        console.log('=== REGISTRATION REQUEST START ===');
        console.log('Request Headers:', JSON.stringify(req.headers, null, 2));
        console.log('Request Body:', JSON.stringify(req.body, null, 2));
        
        // Destructure with default values to prevent undefined errors
        const { 
            name = '', 
            email = '', 
            phone = '', 
            password = '', 
            role = '', 
            location = '',
            acres = 0,
            cropsGrown = [],
            farmingExperience = 0
        } = req.body;

        // Log environment status
        console.log('Environment Status:', {
            NODE_ENV: process.env.NODE_ENV || 'development',
            MONGODB_URI: process.env.MONGODB_URI ? '***MongoDB URI is set***' : 'MongoDB URI is NOT set',
            JWT_SECRET: process.env.JWT_SECRET ? '***JWT Secret is set***' : 'JWT Secret is NOT set'
        });

        // Validate required fields with more detailed error messages
        const requiredFields = [
            { field: 'name', value: name, message: 'Name is required' },
            { field: 'email', value: email, message: 'Email is required' },
            { field: 'phone', value: phone, message: 'Phone number is required' },
            { field: 'password', value: password, message: 'Password is required' },
            { field: 'role', value: role, message: 'Role is required' },
            { field: 'location', value: location, message: 'Location is required' }
        ];

        // Check for missing required fields
        const missingFields = requiredFields
            .filter(field => !field.value || field.value.trim() === '')
            .map(field => field.message);

        if (missingFields.length > 0) {
            return next(new ErrorResponse(`Missing required fields: ${missingFields.join(', ')}`, 400));
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return next(new ErrorResponse('Please provide a valid email address', 400));
        }

        // Validate password length
        if (password.length < 6) {
            return next(new ErrorResponse('Password must be at least 6 characters long', 400));
        }

        // Validate role
        const validRoles = ['farmer', 'buyer', 'admin'];
        if (!validRoles.includes(role.toLowerCase())) {
            return next(new ErrorResponse('Invalid role. Must be one of: farmer, buyer, admin', 400));
        }

        // Check if user already exists
        const existingUser = await User.findOne({
            $or: [
                { email: email.toLowerCase().trim() },
                { phone: phone.trim() }
            ]
        });

        if (existingUser) {
            const field = existingUser.email === email.toLowerCase().trim() ? 'email' : 'phone';
            return next(new ErrorResponse(`User with this ${field} already exists`, 400));
        }

        // Create user object
        const userData = {
            name: name.trim(),
            email: email.toLowerCase().trim(),
            phone: phone.trim(),
            password,
            role: role.toLowerCase(),
            location: location.trim()
        };

        // Add farmer-specific fields if role is farmer
        if (role.toLowerCase() === 'farmer') {
            userData.acres = Number(acres) || 0;
            userData.cropsGrown = Array.isArray(cropsGrown) ? cropsGrown : [];
            userData.farmingExperience = Number(farmingExperience) || 0;
        }

        // Create user in database
        const user = await User.create(userData);

        // Generate JWT token
        const token = user.getSignedJwtToken();

        // Prepare user data for response (exclude sensitive data)
        const userResponse = {
            id: user._id,
            name: user.name,
            email: user.email,
            phone: user.phone,
            role: user.role,
            location: user.location,
            language: user.language || 'english',
            kycStatus: user.kycStatus || 'pending'
        };

        // Add farmer-specific fields to response if role is farmer
        if (user.role === 'farmer') {
            userResponse.acres = user.acres;
            userResponse.cropsGrown = user.cropsGrown || [];
            userResponse.farmingExperience = user.farmingExperience;
        }

        // Add buyer-specific fields to response if role is buyer
        if (user.role === 'buyer') {
            userResponse.preferredProducts = user.preferredProducts || [];
        }

        // Send success response
        res.status(201).json({
            success: true,
            token,
            user: userResponse
        });

    } catch (error) {
        console.error('Registration Error:', {
            name: error.name,
            message: error.message,
            code: error.code,
            errors: error.errors ? JSON.stringify(error.errors) : null,
            stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
        });
        
        // Handle duplicate key errors
        if (error.code === 11000) {
            const field = Object.keys(error.keyPattern || {})[0] || 'field';
            return next(new ErrorResponse(`${field} already exists`, 400));
        }
        
        // Handle validation errors
        if (error.name === 'ValidationError') {
            const messages = error.errors ? Object.values(error.errors).map(val => val.message) : ['Validation failed'];
            return next(new ErrorResponse(`Validation error: ${messages.join(', ')}`, 400));
        }
        
        // Default error
        return next(new ErrorResponse(`Registration failed: ${error.message || 'Unknown error occurred'}`, 500));
    }
});

// @desc    Login user
// @route   POST /api/users/login
// @access  Public
exports.login = asyncHandler(async (req, res, next) => {
    try {
        const { email, password, requestedRole } = req.body;

        // Validate email & password
        if (!email || !password) {
            return next(new ErrorResponse('Please provide an email and password', 400));
        }

        // Check if MongoDB is connected
        const mongoose = require('mongoose');
        if (mongoose.connection.readyState !== 1) {
            return next(new ErrorResponse('Database connection not available. Please check your MongoDB connection.', 503));
        }

        // Check for user
        const user = await User.findOne({ email }).select('+password');

        if (!user) {
            return next(new ErrorResponse('Invalid credentials', 401));
        }

        // Check if password matches
        const isMatch = await user.matchPassword(password);

        if (!isMatch) {
            return next(new ErrorResponse('Invalid credentials', 401));
        }

        // If a specific role was requested, verify the user has that role
        if (requestedRole && user.role.toLowerCase() !== requestedRole.toLowerCase()) {
            return next(new ErrorResponse(`You don't have permission to log in as a ${requestedRole}`, 403));
        }

        // Create token with user role included
        const token = user.getSignedJwtToken();

        // Prepare user data to send back
        const userData = {
            id: user._id,
            name: user.name,
            email: user.email,
            phone: user.phone,
            location: user.location,
            role: user.role,
            language: user.language,
            // Include farmer-specific fields if applicable
            ...(user.role === 'farmer' && {
                acres: user.acres,
                cropsGrown: user.cropsGrown,
                farmingExperience: user.farmingExperience
            }),
            // Include buyer-specific fields if applicable
            ...(user.role === 'buyer' && {
                preferredProducts: user.preferredProducts
            })
        };

        res.status(200).json({
            success: true,
            token,
            user: userData
        });
    } catch (error) {
        console.error('Login error:', error);
        if (error.name === 'MongooseError' || error.message.includes('buffering')) {
            return next(new ErrorResponse('Database connection error. Please check your MongoDB connection.', 503));
        }
        return next(new ErrorResponse(`Login failed: ${error.message}`, 500));
    }
});

// @desc    Get current logged in user
// @route   GET /api/users/me
// @access  Private
exports.getMe = asyncHandler(async (req, res, next) => {
    const user = await User.findById(req.user.id);
    
    if (!user) {
        return next(new ErrorResponse('User not found', 404));
    }
    
    const userResponse = {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        location: user.location,
        language: user.language || 'english',
        kycStatus: user.kycStatus || 'pending',
        createdAt: user.createdAt
    };

    // Add farmer-specific fields if applicable
    if (user.role === 'farmer') {
        userResponse.acres = user.acres;
        userResponse.cropsGrown = user.cropsGrown || [];
        userResponse.farmingExperience = user.farmingExperience;
    }

    // Add buyer-specific fields if applicable
    if (user.role === 'buyer') {
        userResponse.preferredProducts = user.preferredProducts || [];
    }
    
    res.status(200).json({
        success: true,
        data: userResponse
    });
});

// @desc    Update user profile
// @route   PUT /api/users/me
// @access  Private
exports.updateProfile = asyncHandler(async (req, res, next) => {
    console.log('Updating user profile:', req.user.id, req.body);
    
    // Fields that can be updated
    const updateFields = {};
    const allowedFields = ['name', 'email', 'phone', 'location', 'language'];
    
    // Only include fields that are in the allowed list
    Object.keys(req.body).forEach(key => {
        if (allowedFields.includes(key) && req.body[key] !== undefined) {
            updateFields[key] = req.body[key];
        }
    });
    
    // If password is being updated, handle it separately
    if (req.body.password) {
        const salt = await bcrypt.genSalt(10);
        updateFields.password = await bcrypt.hash(req.body.password, salt);
    }
    
    // Find and update user
    const user = await User.findByIdAndUpdate(
        req.user.id,
        updateFields,
        {
            new: true,
            runValidators: true
        }
    );
    
    if (!user) {
        return next(new ErrorResponse('User not found', 404));
    }
    
    // Prepare user data for response
    const userResponse = {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        location: user.location,
        language: user.language || 'english',
        kycStatus: user.kycStatus || 'pending',
        createdAt: user.createdAt
    };
    
    // Add role-specific fields
    if (user.role === 'farmer') {
        userResponse.acres = user.acres;
        userResponse.cropsGrown = user.cropsGrown || [];
        userResponse.farmingExperience = user.farmingExperience;
    } else if (user.role === 'buyer') {
        userResponse.preferredProducts = user.preferredProducts || [];
    }
    
    res.status(200).json({
        success: true,
        data: userResponse
    });
});

// @desc    Forgot password
// @route   POST /api/users/forgotpassword
// @access  Public
exports.forgotPassword = asyncHandler(async (req, res, next) => {
    const { email } = req.body;

    if (!email) {
        return next(new ErrorResponse('Please provide an email', 400));
    }

    try {
        const user = await User.findOne({ email });

        if (!user) {
            return next(new ErrorResponse('No user with that email', 404));
        }

        // Get reset token
        const resetToken = user.getResetPasswordToken();

        await user.save({ validateBeforeSave: false });

        // Create reset URL
        const resetUrl = `${req.protocol}://${req.get('host')}/api/v1/auth/resetpassword/${resetToken}`;

        const message = `You are receiving this email because you (or someone else) has requested the reset of a password. Please make a PUT request to: \n\n ${resetUrl}`;

        try {
            await sendEmail({
                email: user.email,
                subject: 'Password reset token',
                message
            });

            res.status(200).json({ success: true, data: 'Email sent' });
        } catch (err) {
            console.error('Error sending email:', err);
            user.resetPasswordToken = undefined;
            user.resetPasswordExpire = undefined;

            await user.save({ validateBeforeSave: false });

            return next(new ErrorResponse('Email could not be sent', 500));
        }
    } catch (err) {
        return next(new ErrorResponse('Error processing forgot password', 500));
    }
});

// @desc    Reset password
// @route   PUT /api/users/resetpassword/:resettoken
// @access  Public
exports.resetPassword = asyncHandler(async (req, res, next) => {
    // Get hashed token
    const resetPasswordToken = crypto
        .createHash('sha256')
        .update(req.params.resettoken)
        .digest('hex');

    const user = await User.findOne({
        resetPasswordToken,
        resetPasswordExpire: { $gt: Date.now() }
    });

    if (!user) {
        return next(new ErrorResponse('Invalid token', 400));
    }

    // Set new password
    user.password = req.body.password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();

    sendTokenResponse(user, 200, res);
});

// @desc    Update user details
// @route   PUT /api/users/updatedetails
// @access  Private
exports.updateDetails = asyncHandler(async (req, res, next) => {
    const fieldsToUpdate = {
        name: req.body.name,
        email: req.body.email,
        phone: req.body.phone,
        location: req.body.location
    };

    const user = await User.findByIdAndUpdate(req.user.id, fieldsToUpdate, {
        new: true,
        runValidators: true
    });

    res.status(200).json({
        success: true,
        data: user
    });
});

// @desc    Update password
// @route   PUT /api/users/updatepassword
// @access  Private
exports.updatePassword = asyncHandler(async (req, res, next) => {
    const user = await User.findById(req.user.id).select('+password');

    // Check current password
    if (!(await user.matchPassword(req.body.currentPassword))) {
        return next(new ErrorResponse('Password is incorrect', 401));
    }

    user.password = req.body.newPassword;
    await user.save();

    sendTokenResponse(user, 200, res);
});

// @desc    Logout user / clear cookie
// @route   GET /api/users/logout
// @access  Private
exports.logout = asyncHandler(async (req, res, next) => {
    res.cookie('token', 'none', {
        expires: new Date(Date.now() + 10 * 1000),
        httpOnly: true
    });

    res.status(200).json({
        success: true,
        data: {}
    });
});

// Get token from model, create cookie and send response
const sendTokenResponse = (user, statusCode, res) => {
    // Create token
    const token = user.getSignedJwtToken();

    const options = {
        expires: new Date(
            Date.now() + process.env.JWT_COOKIE_EXPIRE * 24 * 60 * 60 * 1000
        ),
        httpOnly: true
    };

    if (process.env.NODE_ENV === 'production') {
        options.secure = true;
    }

    res
        .status(statusCode)
        .cookie('token', token, options)
        .json({
            success: true,
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });
};