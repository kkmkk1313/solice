const User = require('../../models/userModel');
const crypto = require('crypto');
const cloudinary = require('cloudinary');
const ErrorHandler = require('../../utils/errorHandler');

// Register User
exports.registerUser = async ({ name, email, gender, password, avatar }) => {
    const myCloud = await cloudinary.v2.uploader.upload(avatar, {
        folder: "avatars",
        width: 150,
        crop: "scale",
    });

    const user = await User.create({
        name,
        email,
        gender,
        password,
        avatar: {
            public_id: myCloud.public_id,
            url: myCloud.secure_url,
        },
    });
    return user;
};

// Login User
exports.loginUser = async (email) => {
    const user = await User.findOne({ email }).select("+password");
    if (!user) {
        throw new ErrorHandler("Invalid Email or Password", 401);
    }
    return user;
};

// Get User by ID
exports.getUserById = async (id) => {
    const user = await User.findById(id);
    if (!user) {
        throw new ErrorHandler(`User doesn't exist with id: ${id}`, 404);
    }
    return user;
};

// Get All Users
exports.getAllUsers = async () => {
    const users = await User.find();
    return users;
};

// Update User Role by ID
exports.updateUserRoleById = async (id, data) => {
    const updatedUser = await User.findByIdAndUpdate(id, data, {
        new: true,
        runValidators: true,
        useFindAndModify: false,
    });
    return updatedUser;
};

// Delete User by ID
exports.deleteUserById = async (id) => {
    const user = await User.findById(id);
    if (!user) {
        throw new ErrorHandler(`User doesn't exist with id: ${id}`, 404);
    }
    await user.remove();
    return true;
};

// Update User Profile (including avatar)
exports.updateUserProfile = async (userId, updateData, avatar) => {
    const user = await User.findById(userId);
    if (!user) {
        throw new ErrorHandler(`User not found`, 404);
    }

    if (avatar) {
        // Remove old avatar
        await cloudinary.v2.uploader.destroy(user.avatar.public_id);
        // Upload new avatar
        const myCloud = await cloudinary.v2.uploader.upload(avatar, {
            folder: "avatars",
            width: 150,
            crop: "scale",
        });
        updateData.avatar = {
            public_id: myCloud.public_id,
            url: myCloud.secure_url,
        };
    }

    const updatedUser = await User.findByIdAndUpdate(userId, updateData, {
        new: true,
        runValidators: true,
        useFindAndModify: false,
    });
    return updatedUser;
};