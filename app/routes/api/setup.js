const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Admin = mongoose.model('admin');

// POST /api/setup/create-admin - Crear admin de prueba
router.post('/create-admin', async (req, res) => {
  try {
    // Verificar si ya existe un admin
    const existingAdmin = await Admin.findOne({ email: 'admin@joltcab.com' });
    
    if (existingAdmin) {
      return res.json({
        success: true,
        message: 'Admin ya existe',
        credentials: {
          email: 'admin@joltcab.com',
          password: 'Usa la contraseña que configuraste'
        }
      });
    }

    // Crear nuevo admin
    const newAdmin = new Admin({
      email: 'admin@joltcab.com',
      password: 'admin123',
      name: 'Admin',
      first_name: 'Admin',
      last_name: 'JoltCab',
      type: 'admin',
      is_approved: true,
      is_email_verified: true
    });

    await newAdmin.save();

    res.json({
      success: true,
      message: 'Admin creado exitosamente',
      credentials: {
        email: 'admin@joltcab.com',
        password: 'admin123'
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// GET /api/setup/list-admins - Listar admins
router.get('/list-admins', async (req, res) => {
  try {
    const admins = await Admin.find({}).select('email name first_name last_name is_approved');
    
    res.json({
      success: true,
      count: admins.length,
      admins: admins.map(admin => ({
        email: admin.email,
        name: admin.name || `${admin.first_name} ${admin.last_name}`,
        is_approved: admin.is_approved
      }))
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;
