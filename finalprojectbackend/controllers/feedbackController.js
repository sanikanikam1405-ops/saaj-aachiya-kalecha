const Feedback = require('../models/Feedback');

const createFeedback = async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'user') {
      return res.status(403).json({
        success: false,
        message: 'Customer account required'
      });
    }

    const rating = Number(req.body.rating);
    const message = String(req.body.message || '').trim();

    if (!Number.isInteger(rating) || rating < 1 || rating > 5 || !message) {
      return res.status(400).json({
        success: false,
        message: 'Select a rating and enter your feedback'
      });
    }

    const feedback = await Feedback.create({
      customer: req.user.id,
      rating,
      message
    });

    return res.status(201).json({
      success: true,
      message: 'Feedback submitted successfully',
      feedback
    });
  } catch (error) {
    console.error('Create Feedback Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Unable to submit feedback'
    });
  }
};

const getMyFeedback = async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'user') {
      return res.status(403).json({
        success: false,
        message: 'Customer account required'
      });
    }

    const feedback = await Feedback.find({
      customer: req.user.id
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      total: feedback.length,
      feedback
    });
  } catch (error) {
    console.error('Get My Feedback Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Unable to fetch feedback'
    });
  }
};

const getAllFeedback = async (req, res) => {
  try {
    const feedback = await Feedback.find()
      .populate('customer', 'fullName email')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      total: feedback.length,
      feedback
    });
  } catch (error) {
    console.error('Get All Feedback Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Unable to fetch feedback'
    });
  }
};

module.exports = {
  createFeedback,
  getMyFeedback,
  getAllFeedback
};