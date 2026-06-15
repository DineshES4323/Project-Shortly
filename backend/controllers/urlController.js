import Url from '../models/Url.js';
import Visit from '../models/Visit.js';
import generateShortCode from '../utils/generateShortCode.js';

// @desc    Create a short URL
// @route   POST /api/url/create
// @access  Private
export const createShortUrl = async (req, res, next) => {
  try {
    const { originalUrl } = req.body;
    const userId = req.user._id;

    // Check if short code collision loop
    let shortCode = '';
    let isUnique = false;
    let attempts = 0;

    while (!isUnique && attempts < 10) {
      shortCode = generateShortCode();
      const existingUrl = await Url.findOne({ shortCode });
      if (!existingUrl) {
        isUnique = true;
      }
      attempts++;
    }

    if (!isUnique) {
      return res.status(500).json({ message: 'Error generating short code. Please try again.' });
    }

    const newUrl = await Url.create({
      userId,
      originalUrl,
      shortCode,
    });

    res.status(201).json(newUrl);
  } catch (error) {
    next(error);
  }
};

// @desc    Get all user's URLs with pagination, search & sort
// @route   GET /api/url/all
// @access  Private
export const getAllUrls = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { search, sortBy, order, page = 1, limit = 10 } = req.query;

    const query = { userId };

    if (search) {
      query.$or = [
        { originalUrl: { $regex: search, $options: 'i' } },
        { shortCode: { $regex: search, $options: 'i' } },
      ];
    }

    let sortOption = {};
    if (sortBy) {
      const sortOrder = order === 'asc' ? 1 : -1;
      sortOption[sortBy] = sortOrder;
    } else {
      sortOption['createdAt'] = -1; // Newest first by default
    }

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skipIndex = (pageNum - 1) * limitNum;

    const total = await Url.countDocuments(query);
    const urls = await Url.find(query)
      .sort(sortOption)
      .limit(limitNum)
      .skip(skipIndex);

    res.json({
      urls,
      page: pageNum,
      pages: Math.ceil(total / limitNum),
      total,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a short URL
// @route   DELETE /api/url/:id
// @access  Private
export const deleteUrl = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const urlId = req.params.id;

    // Find the URL and ensure it belongs to the logged-in user
    const url = await Url.findOne({ _id: urlId, userId });

    if (!url) {
      return res.status(404).json({ message: 'URL not found or unauthorized' });
    }

    // Delete URL
    await Url.deleteOne({ _id: urlId });

    // Delete all associated visits
    await Visit.deleteMany({ urlId });

    res.json({ message: 'URL and analytics deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle URL active status
// @route   PATCH /api/url/:id/toggle
// @access  Private
export const toggleUrlStatus = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const urlId = req.params.id;

    // Find the URL and ensure it belongs to the logged-in user
    const url = await Url.findOne({ _id: urlId, userId });

    if (!url) {
      return res.status(404).json({ message: 'URL not found or unauthorized' });
    }

    // Toggle active status
    url.isActive = url.isActive === false ? true : false;
    await url.save();

    res.json(url);
  } catch (error) {
    next(error);
  }
};
