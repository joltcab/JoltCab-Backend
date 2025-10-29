var admin = require('../controllers/admin');
const adminLoginController = require('../controllers/admin/adminLogin');
const notifyAdminController = require('../controllers/admin/notifyAdmin');
const adminUsersController = require('../controllers/admin/adminUsers');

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

     // Admin users management
     app.route('/api/admin/users')
          .get(adminUsersController.listAdminUsers);
     
     app.route('/api/admin/users/:admin_id')
          .put(adminUsersController.updateAdminUser);

     // Check permission
     app.route('/api/admin/check-permission')
          .post(adminUsersController.checkPermission);
     
     // ==================== ORIGINAL ROUTES ====================
     app.route('/sendmasssms').get(admin.sendmasssms);
     
    app.route('/getappkeys').post(admin.getappkeys);
    app.route('/getlanguages').post(admin.getlanguages);
    app.route('/updateDatabaseTable').get(admin.updateDatabaseTable);
    app.route('/getsettingdetail').post(admin.getsettingdetail);
    app.route('/delete_users').post(admin.delete_users);
    
};
