const Product = require('../../models/productModel');
const cloudinary = require('cloudinary');
const ErrorHandler = require('../../utils/errorHandler');

class ProductService {
  // Get all products with search, filter, pagination
  static async getAllProducts(queryParams) {
    const resultPerPage = 12;
    const productsCount = await Product.countDocuments();

    const searchFeature = new SearchFeatures(Product.find(), queryParams)
      .search()
      .filter();

    let products = await searchFeature.query;
    const filteredProductsCount = products.length;

    searchFeature.pagination(resultPerPage);
    products = await searchFeature.query.clone();

    return {
      products,
      productsCount,
      resultPerPage,
      filteredProductsCount,
    };
  }

  // Get products (for sliders, etc.)
  static async getProducts() {
    return await Product.find();
  }

  // Get all products (admin)
  static async getAdminProducts() {
    return await Product.find();
  }

  // Get product details by ID
  static async getProductById(id) {
    const product = await Product.findById(id);
    if (!product) throw new ErrorHandler('Product Not Found', 404);
    return product;
  }

  // Create a new product
  static async createProduct(data, userId) {
    // Handle images
    let images = [];
    if (typeof data.images === 'string') {
      images.push(data.images);
    } else {
      images = data.images;
    }

    const imagesLink = [];
    for (const image of images) {
      const result = await cloudinary.v2.uploader.upload(image, { folder: 'products' });
      imagesLink.push({ public_id: result.public_id, url: result.secure_url });
    }

    // Handle brand logo upload
    const logoResult = await cloudinary.v2.uploader.upload(data.logo, { folder: 'brands' });
    const brandLogo = {
      public_id: logoResult.public_id,
      url: logoResult.secure_url,
    };

    // Build brand object
    data.brand = {
      name: data.brandname,
      logo: brandLogo,
    };

    data.images = imagesLink;
    data.user = userId;

    // Parse specifications
    if (data.specifications && Array.isArray(data.specifications)) {
      data.specifications = data.specifications.map((s) => JSON.parse(s));
    }

    const product = await Product.create(data);
    return product;
  }

  // Update product
  static async updateProduct(id, data, files) {
    let product = await Product.findById(id);
    if (!product) throw new ErrorHandler('Product Not Found', 404);

    // Handle images update
    if (files && files.images !== undefined) {
      let images = [];
      if (typeof files.images === 'string') {
        images.push(files.images);
      } else {
        images = files.images;
      }
      // Destroy old images
      for (const img of product.images) {
        await cloudinary.v2.uploader.destroy(img.public_id);
      }
      // Upload new images
      const imagesLink = [];
      for (const image of images) {
        const result = await cloudinary.v2.uploader.upload(image, { folder: 'products' });
        imagesLink.push({ public_id: result.public_id, url: result.secure_url });
      }
      data.images = imagesLink;
    }

    // Handle logo update
    if (files && files.logo && files.logo.length > 0) {
      await cloudinary.v2.uploader.destroy(product.brand.logo.public_id);
      const logoResult = await cloudinary.v2.uploader.upload(files.logo, { folder: 'brands' });
      data.brand = {
        name: data.brandname,
        logo: {
          public_id: logoResult.public_id,
          url: logoResult.secure_url,
        },
      };
    }

    // Parse specifications
    if (data.specifications && Array.isArray(data.specifications)) {
      data.specifications = data.specifications.map((s) => JSON.parse(s));
    }

    // Update product
    product = await Product.findByIdAndUpdate(id, data, {
      new: true,
      runValidators: true,
      useFindAndModify: false,
    });
    return product;
  }

  // Delete product
  static async deleteProduct(id) {
    const product = await Product.findById(id);
    if (!product) throw new ErrorHandler('Product Not Found', 404);

    // Remove images from cloudinary
    for (const img of product.images) {
      await cloudinary.v2.uploader.destroy(img.public_id);
    }

    await product.remove();
    return true;
  }

  // Add or update review
  static async createReview(productId, userId, name, rating, comment) {
    const product = await Product.findById(productId);
    if (!product) throw new ErrorHandler('Product Not Found', 404);

    const review = {
      user: userId,
      name,
      rating: Number(rating),
      comment,
    };

    const isReviewed = product.reviews.find(rev => rev.user.toString() === userId.toString());

    if (isReviewed) {
      // Update existing review
      product.reviews.forEach((rev) => {
        if (rev.user.toString() === userId.toString()) {
          rev.rating = rating;
          rev.comment = comment;
        }
      });
    } else {
      product.reviews.push(review);
    }

    // Recalculate ratings
    let totalRating = 0;
    product.reviews.forEach((rev) => {
      totalRating += rev.rating;
    });
    product.ratings = totalRating / product.reviews.length;
    product.numOfReviews = product.reviews.length;

    await product.save({ validateBeforeSave: false });
    return product;
  }

  // Get reviews of a product
  static async getProductReviews(productId) {
    const product = await Product.findById(productId);
    if (!product) throw new ErrorHandler('Product Not Found', 404);
    return product.reviews;
  }

  // Delete a review
  static async deleteReview(productId, reviewId) {
    const product = await Product.findById(productId);
    if (!product) throw new ErrorHandler('Product Not Found', 404);

    const reviews = product.reviews.filter(rev => rev._id.toString() !== reviewId.toString());

    let totalRating = 0;
    reviews.forEach((rev) => {
      totalRating += rev.rating;
    });
    const ratings = reviews.length === 0 ? 0 : totalRating / reviews.length;
    const numOfReviews = reviews.length;

    await Product.findByIdAndUpdate(productId, {
      reviews,
      ratings,
      numOfReviews,
    }, {
      new: true,
      runValidators: true,
      useFindAndModify: false,
    });
  }
}

module.exports = ProductService;