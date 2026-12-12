const Enquiry = require('../models/Enquiry');

exports.createEnquiry = async (req, res) => {
  try {
    const { fullName, email, mobile, message } = req.body;

    if (!fullName?.trim() || !email?.trim() || !mobile?.trim() || !message?.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Please complete all fields'
      });
    }

    const enquiry = await Enquiry.create({
      fullName: fullName.trim(),
      email: email.trim().toLowerCase(),
      mobile: mobile.trim(),
      message: message.trim()
    });

    return res.status(201).json({
      success: true,
      message: 'Your enquiry has been sent successfully.',
      enquiry
    });
  } catch (error) {
    console.error('Create Enquiry Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Unable to send your enquiry'
    });
  }
};

exports.getAllEnquiries = async (req, res) => {
  try {
    const enquiries = await Enquiry.find().sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      total: enquiries.length,
      enquiries
    });
  } catch (error) {
    console.error('Get Enquiries Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Unable to fetch enquiries'
    });
  }
};