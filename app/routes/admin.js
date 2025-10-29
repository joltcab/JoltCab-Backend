var admin = require('../controllers/admin');
const adminLoginController = require('../controllers/admin/adminLogin');
const notifyAdminController = require('../controllers/admin/notifyAdmin');

var admins = require('mongoose').model('admin');
var session = require("express-session");

module.exports = function (app) {
     
     // ==================== BASE44 PORTED ====================
     
     // Admin login (Base44)
     app.route('/api/admin/login')
          .post(adminLoginController.adminLogin);
     
     // Notify admins (Base44)
     app.route('/api/admin/notify')
          .post(notifyAdminController.notifyAdmin);
     
     // ==================== ORIGINAL ROUTES ====================
     app.route('/sendmasssms').get(admin.sendmasssms);
     
    app.route('/getappkeys').post(admin.getappkeys);
    app.route('/getlanguages').post(admin.getlanguages);
    app.route('/updateDatabaseTable').get(admin.updateDatabaseTable);
    app.route('/getsettingdetail').post(admin.getsettingdetail);
    app.route('/delete_users').post(admin.delete_users);
    
};
