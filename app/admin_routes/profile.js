module.exports = function(app) {
    const Admin = require('mongoose').model('admin');
    const multer = require('multer');
    const path = require('path');
    const bcrypt = require('bcryptjs');
    
    // Configure multer for avatar upload
    const storage = multer.diskStorage({
        destination: function (req, file, cb) {
            cb(null, './public/images/admin_avatars')
        },
        filename: function (req, file, cb) {
            const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
            cb(null, 'avatar-' + uniqueSuffix + path.extname(file.originalname));
        }
    });
    
    const upload = multer({ 
        storage: storage,
        limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max
        fileFilter: function (req, file, cb) {
            const filetypes = /jpeg|jpg|png|gif/;
            const mimetype = filetypes.test(file.mimetype);
            const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
            
            if (mimetype && extname) {
                return cb(null, true);
            }
            cb(new Error('Only image files are allowed!'));
        }
    });
    
    // Show profile page
    app.route('/admin/profile').get(async function(req, res) {
        if (typeof req.session.userid == 'undefined') {
            return res.redirect('/admin');
        }
        
        try {
            const admin = await Admin.findById(req.session.userid);
            
            if (!admin) {
                return res.redirect('/admin');
            }
            
            res.render('admin_profile', { 
                admin: admin
            });
        } catch (error) {
            console.error('Error loading admin profile:', error);
            res.redirect('/dashboard');
        }
    });
    
    // Update profile
    app.route('/admin/profile/update').post(upload.single('avatar'), async function(req, res) {
        if (typeof req.session.userid == 'undefined') {
            return res.status(401).json({ success: false, message: 'Not authenticated' });
        }
        
        try {
            const admin = await Admin.findById(req.session.userid);
            
            if (!admin) {
                return res.status(404).json({ success: false, message: 'Admin not found' });
            }
            
            // Update fields
            if (req.body.first_name) admin.first_name = req.body.first_name;
            if (req.body.last_name) admin.last_name = req.body.last_name;
            if (req.body.phone) admin.phone = req.body.phone;
            if (req.body.department) admin.department = req.body.department;
            if (req.body.language) admin.language = req.body.language;
            
            // Update avatar if uploaded
            if (req.file) {
                admin.avatar = '/images/admin_avatars/' + req.file.filename;
            }
            
            await admin.save();
            
            res.json({ 
                success: true, 
                message: 'Profile updated successfully',
                admin: {
                    first_name: admin.first_name,
                    last_name: admin.last_name,
                    phone: admin.phone,
                    department: admin.department,
                    language: admin.language,
                    avatar: admin.avatar
                }
            });
        } catch (error) {
            console.error('Error updating admin profile:', error);
            res.status(500).json({ 
                success: false, 
                message: 'Error updating profile' 
            });
        }
    });
    
    // Change password
    app.route('/admin/profile/change-password').post(async function(req, res) {
        if (typeof req.session.userid == 'undefined') {
            return res.status(401).json({ success: false, message: 'Not authenticated' });
        }
        
        try {
            const admin = await Admin.findById(req.session.userid);
            
            if (!admin) {
                return res.status(404).json({ success: false, message: 'Admin not found' });
            }
            
            // Verify current password
            const isMatch = await admin.comparePassword(req.body.current_password);
            
            if (!isMatch) {
                return res.json({ 
                    success: false, 
                    message: 'Current password is incorrect' 
                });
            }
            
            // Hash and save new password
            const salt = await bcrypt.genSalt(10);
            admin.password = await bcrypt.hash(req.body.new_password, salt);
            
            await admin.save();
            
            res.json({ 
                success: true, 
                message: 'Password changed successfully' 
            });
        } catch (error) {
            console.error('Error changing password:', error);
            res.status(500).json({ 
                success: false, 
                message: 'Error changing password' 
            });
        }
    });
};
