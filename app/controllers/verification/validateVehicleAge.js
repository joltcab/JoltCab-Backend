/**
 * Validate Vehicle Age Controller
 * Portado de Base44: validateVehicleAge.js
 */

const mongoose = require('mongoose');

exports.validateVehicleAge = async (req, res) => {
  try {
    const { vehicle_year, max_age = 10 } = req.body;

    if (!vehicle_year) {
      return res.status(400).json({ success: false, error: 'Vehicle year required' });
    }

    console.log('🚗 [ValidateVehicleAge] Validating year:', vehicle_year);

    const currentYear = new Date().getFullYear();
    const vehicleAge = currentYear - parseInt(vehicle_year);
    const isValid = vehicleAge <= max_age;

    console.log('✅ [ValidateVehicleAge] Age:', vehicleAge, 'Valid:', isValid);

    return res.json({
      success: true,
      validation: {
        vehicle_year: parseInt(vehicle_year),
        current_year: currentYear,
        vehicle_age: vehicleAge,
        max_age_allowed: max_age,
        is_valid: isValid,
        message: isValid 
          ? 'Vehicle age is acceptable' 
          : `Vehicle is too old. Maximum age allowed is ${max_age} years.`
      }
    });
  } catch (error) {
    console.error('❌ Validate vehicle age error:', error);
    return res.status(500).json({ success: false, error: error.message });
  }
};
