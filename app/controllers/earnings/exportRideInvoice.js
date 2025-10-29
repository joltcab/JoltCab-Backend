/**
 * Export Ride Invoice Controller
 */

const mongoose = require('mongoose');

exports.exportInvoice = async (req, res) => {
  try {
    const { ride_id } = req.params;
    const Request = mongoose.model('request');
    const ride = await Request.findById(ride_id).populate('user provider');

    if (!ride) return res.status(404).json({ success: false, error: 'Ride not found' });

    const invoice = {
      invoice_number: `INV-${ride._id}`,
      date: ride.created_at,
      passenger: { name: ride.user?.name, email: ride.user?.email },
      driver: { name: ride.provider?.name },
      ride_details: {
        pickup: ride.pickup_address,
        dropoff: ride.dropoff_address,
        distance_km: ride.distance,
        duration_min: ride.duration
      },
      charges: {
        base_fare: ride.base_fare,
        distance_charge: ride.distance_fare,
        time_charge: ride.time_fare,
        subtotal: ride.total_fare,
        tax: ride.tax,
        total: ride.total_fare + (ride.tax || 0)
      }
    };

    return res.json({ success: true, invoice });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};
