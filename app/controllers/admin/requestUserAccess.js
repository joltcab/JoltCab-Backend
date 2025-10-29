/**
 * Request/Verify/End User Access Controllers
 */

const mongoose = require('mongoose');

exports.requestUserAccess = async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'admin') return res.status(403).json({ success: false, error: 'Admin only' });

    const { user_id, reason } = req.body;
    const AccessRequest = mongoose.model('access_request');
    const request = await AccessRequest.create({ admin_id: req.user.id, user_id, reason, status: 'pending', requested_at: new Date() });

    return res.json({ success: true, request });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.verifyUserAccess = async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'admin') return res.status(403).json({ success: false, error: 'Admin only' });

    const { request_id } = req.params;
    const AccessRequest = mongoose.model('access_request');
    const request = await AccessRequest.findByIdAndUpdate(request_id, { status: 'approved', approved_at: new Date() }, { new: true });

    return res.json({ success: true, request });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.endUserAccess = async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'admin') return res.status(403).json({ success: false, error: 'Admin only' });

    const { request_id } = req.params;
    const AccessRequest = mongoose.model('access_request');
    const request = await AccessRequest.findByIdAndUpdate(request_id, { status: 'ended', ended_at: new Date() }, { new: true });

    return res.json({ success: true, request });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};
