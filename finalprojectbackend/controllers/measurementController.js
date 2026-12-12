const Measurement = require('../models/Measurement');

exports.getMyMeasurements = async (req, res) => {
  try {
    if (req.user.role !== 'user') {
      return res.status(403).json({
        success: false,
        message: 'Customer account required'
      });
    }

    const measurement = await Measurement.findOne({
      customer: req.user.id
    });

    return res.status(200).json({
      success: true,
      measurement
    });
  } catch (error) {
    console.error('Get Measurements Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Unable to fetch measurements'
    });
  }
};

exports.saveMyMeasurements = async (req, res) => {
  try {
    if (req.user.role !== 'user') {
      return res.status(403).json({
        success: false,
        message: 'Customer account required'
      });
    }

    const fields = [
      'bust',
      'waist',
      'hip',
      'shoulder',
      'blouseLength',
      'sleeveLength',
      'armhole',
      'frontNeckDepth',
      'backNeckDepth'
    ];

    const values = {};

    for (const field of fields) {
      const value = Number(req.body[field]);

      if (!Number.isFinite(value) || value <= 0) {
        return res.status(400).json({
          success: false,
          message: `Enter a valid value for ${field}`
        });
      }

      values[field] = value;
    }

    values.notes = (req.body.notes || '').trim();

    const measurement = await Measurement.findOneAndUpdate(
      { customer: req.user.id },
      { $set: values, $setOnInsert: { customer: req.user.id } },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true
      }
    );

    return res.status(200).json({
      success: true,
      message: 'Measurements saved successfully',
      measurement
    });
  } catch (error) {
    console.error('Save Measurements Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Unable to save measurements'
    });
  }
};

exports.getAllMeasurements = async (req, res) => {
  try {
    const measurements = await Measurement.find()
      .populate('customer', 'fullName email mobile')
      .sort({ updatedAt: -1 });

    return res.status(200).json({
      success: true,
      total: measurements.length,
      measurements
    });
  } catch (error) {
    console.error('Get All Measurements Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Unable to fetch measurements'
    });
  }
};