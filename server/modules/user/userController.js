const {
    registerUser,
    loginUser,
    getUserById,
    getAllUsers,
    updateUserRoleById,
    deleteUserById,
    updateUserProfile,
} = require('./userService');

const asyncErrorHandler = require('../../middlewares/helpers/asyncErrorHandler');
const ErrorHandler = require('../../utils/errorHandler');
const sendToken = require('../../utils/sendToken');

// Register User
exports.registerUser = asyncErrorHandler(async (req, res, next) => {
    const { name, email, gender, password, avatar } = req.body;
    const user = await registerUser({ name, email, gender, password, avatar });
    sendToken(user, 201, res);
});

// Login User
exports.loginUser = asyncErrorHandler(async (req, res, next) => {
    const { email, password } = req.body;
    if (!email || !password) {
        return next(new ErrorHandler('Please Enter Email And Password', 400));
    }
    const user = await loginUser(email);
    const isPasswordMatched = await user.comparePassword(password);
    if (!isPasswordMatched) {
        return next(new ErrorHandler('Invalid Email or Password', 401));
    }
    sendToken(user, 200, res);
});

// Logout User
exports.logoutUser = asyncErrorHandler(async (req, res, next) => {
    res.cookie('token', null, {
        expires: new Date(Date.now()),
        httpOnly: true,
    });
    res.status(200).json({ success: true, message: 'Logged Out' });
});

// Get User Details
exports.getUserDetails = asyncErrorHandler(async (req, res, next) => {
    const user = await getUserById(req.user.id);
    res.status(200).json({ success: true, user });
});

// Reset Password
exports.resetPassword = asyncErrorHandler(async (req, res, next) => {
    const resetPasswordToken = crypto.createHash('sha256').update(req.params.token).digest('hex');
    const user = await User.findOne({
        resetPasswordToken,
        resetPasswordExpire: { $gt: Date.now() },
    });
    if (!user) {
        return next(new ErrorHandler('Invalid reset password token', 404));
    }
    user.password = req.body.password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();
    sendToken(user, 200, res);
});

// Update Password
exports.updatePassword = asyncErrorHandler(async (req, res, next) => {
    const user = await User.findById(req.user.id).select('+password');
    const isPasswordMatched = await user.comparePassword(req.body.oldPassword);
    if (!isPasswordMatched) {
        return next(new ErrorHandler('Old Password is Invalid', 400));
    }
    user.password = req.body.newPassword;
    await user.save();
    sendToken(user, 200, res);
});

// Update User Profile
exports.updateProfile = asyncErrorHandler(async (req, res, next) => {
    const updateData = {
        name: req.body.name,
        email: req.body.email,
    };
    const avatar = req.body.avatar; // optional
    const updatedUser = await updateUserProfile(req.user.id, updateData, avatar);
    res.status(200).json({ success: true, user: updatedUser });
});

// Admin: Get All Users
exports.getAllUsers = asyncErrorHandler(async (req, res, next) => {
    const users = await getAllUsers();
    res.status(200).json({ success: true, users });
});

// Admin: Get Single User
exports.getSingleUser = asyncErrorHandler(async (req, res, next) => {
    const user = await getUserById(req.params.id);
    res.status(200).json({ success: true, user });
});

// Admin: Update User Role
exports.updateUserRole = asyncErrorHandler(async (req, res, next) => {
    const { name, email, gender, role } = req.body;
    await updateUserRoleById(req.params.id, { name, email, gender, role });
    res.status(200).json({ success: true });
});

// Admin: Delete User
exports.deleteUser = asyncErrorHandler(async (req, res, next) => {
    await deleteUserById(req.params.id);
    res.status(200).json({ success: true });
});