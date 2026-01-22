const ProductService = require('./productService');
const asyncErrorHandler = require('../../middlewares/helpers/asyncErrorHandler');

// Get all products with search, filter, pagination
exports.getAllProducts = asyncErrorHandler(async (req, res, next) => {
  const data = await ProductService.getAllProducts(req.query);
  res.status(200).json({ success: true, ...data });
});

// Get all products (for sliders or public display)
exports.getProducts = asyncErrorHandler(async (req, res, next) => {
  const products = await ProductService.getProducts();
  res.status(200).json({ success: true, products });
});

// Admin: Get all products
exports.getAdminProducts = asyncErrorHandler(async (req, res, next) => {
  const products = await ProductService.getAdminProducts();
  res.status(200).json({ success: true, products });
});

// Get product details
exports.getProductDetails = asyncErrorHandler(async (req, res, next) => {
  const product = await ProductService.getProductById(req.params.id);
  res.status(200).json({ success: true, product });
});

// Admin: Create product
exports.createProduct = asyncErrorHandler(async (req, res, next) => {
  const product = await ProductService.createProduct(req.body, req.user.id);
  res.status(201).json({ success: true, product });
});

// Admin: Update product
exports.updateProduct = asyncErrorHandler(async (req, res, next) => {
  const files = {
    images: req.body.images,
    logo: req.body.logo,
  };
  const product = await ProductService.updateProduct(req.params.id, req.body, files);
  res.status(200).json({ success: true, product });
});

// Admin: Delete product
exports.deleteProduct = asyncErrorHandler(async (req, res, next) => {
  await ProductService.deleteProduct(req.params.id);
  res.status(200).json({ success: true });
});

// Create or update review
exports.createProductReview = asyncErrorHandler(async (req, res, next) => {
  const { rating, comment, productId } = req.body;
  await ProductService.createReview(productId, req.user._id, req.user.name, rating, comment);
  res.status(200).json({ success: true });
});

// Get all reviews for a product
exports.getProductReviews = asyncErrorHandler(async (req, res, next) => {
  const reviews = await ProductService.getProductReviews(req.query.id);
  res.status(200).json({ success: true, reviews });
});

// Delete review
exports.deleteReview = asyncErrorHandler(async (req, res, next) => {
  const { productId, id } = req.query;
  await ProductService.deleteReview(productId, id);
  res.status(200).json({ success: true });
});