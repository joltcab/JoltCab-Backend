/**
 * Register Driver Controller
 * Portado de Base44: registerDriver.js
 * 
 * Convierte un usuario normal en driver
 */

const mongoose = require('mongoose');

/**
 * Registrar como driver
 * POST /api/auth/register-driver
 */
exports.registerDriver = async (req, res) => {
  try {
    // Usuario debe estar autenticado
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized'
      });
    }

    console.log('🚗 [RegisterDriver] User requesting driver registration:', req.user.email);

    const {
      // Datos del vehículo
      vehicle_make,
      vehicle_model,
      vehicle_year,
      vehicle_color,
      vehicle_plate,
      vehicle_seats,
      service_type_id,
      service_type_name,
      
      // Datos bancarios
      bank_account_holder,
      bank_routing_number,
      bank_account_number,
    } = req.body;

    // Validación básica
    if (!vehicle_make || !vehicle_model || !vehicle_year) {
      return res.status(400).json({
        success: false,
        error: 'Missing required vehicle information'
      });
    }

    if (!service_type_id) {
      return res.status(400).json({
        success: false,
        error: 'Please select a service type'
      });
    }

    console.log('✅ [RegisterDriver] Validation passed');

    // PASO 1: Actualizar rol del usuario a "driver"
    const User = mongoose.model('user');
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    console.log('📝 [RegisterDriver] Updating user role to driver...');

    // Actualizar tipo de usuario a provider (driver)
    user.type = 'provider';
    user.status = 'pending'; // Pendiente hasta aprobar documentos
    await user.save();

    console.log('✅ [RegisterDriver] User role updated to driver');

    // PASO 2: Crear o actualizar perfil de driver
    try {
      const Provider = mongoose.model('provider');
      
      let provider = await Provider.findOne({ user: user._id });

      if (provider) {
        // Actualizar perfil existente
        console.log('📝 [RegisterDriver] Updating existing driver profile...');
        
        provider.vehicle_make = vehicle_make;
        provider.vehicle_model = vehicle_model;
        provider.vehicle_year = vehicle_year;
        provider.vehicle_color = vehicle_color;
        provider.vehicle_plate = vehicle_plate;
        provider.vehicle_seats = vehicle_seats || 4;
        provider.service_type = service_type_id;
        provider.bank_account_holder = bank_account_holder;
        provider.bank_routing_number = bank_routing_number;
        provider.bank_account_number = bank_account_number;
        provider.background_check_status = 'pending';
        provider.is_online = false;
        
        await provider.save();
      } else {
        // Crear nuevo perfil
        console.log('➕ [RegisterDriver] Creating new driver profile...');
        
        provider = await Provider.create({
          user: user._id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          vehicle_make,
          vehicle_model,
          vehicle_year,
          vehicle_color,
          vehicle_plate,
          vehicle_seats: vehicle_seats || 4,
          service_type: service_type_id,
          bank_account_holder,
          bank_routing_number,
          bank_account_number,
          background_check_status: 'pending',
          is_online: false,
          rating: 5.0,
          total_trips: 0,
          status: 'pending'
        });
      }

      console.log('✅ [RegisterDriver] Driver profile created/updated:', provider._id);

    } catch (profileError) {
      console.error('❌ [RegisterDriver] Error creating driver profile:', profileError);
      
      // Revertir cambio de rol si falla
      try {
        user.type = 'user';
        user.status = 'active';
        await user.save();
      } catch (revertError) {
        console.error('❌ [RegisterDriver] Error reverting role change:', revertError);
      }

      return res.status(500).json({
        success: false,
        error: 'Failed to create driver profile',
        details: profileError.message
      });
    }

    // PASO 3: Crear registro de verificación si no existe
    try {
      // Verificar si ya existe un registro de verificación
      // (En tu modelo actual esto podría estar en el provider o user)
      console.log('📝 [RegisterDriver] Verification data will be created on document upload');
    } catch (verificationError) {
      console.error('⚠️ [RegisterDriver] Error with verification data:', verificationError);
      // No es crítico, continuamos
    }

    // PASO 4: Enviar notificación de bienvenida
    try {
      const Notification = mongoose.model('notification');
      
      await Notification.create({
        user: user._id,
        type: 'info',
        title: '🎉 Welcome to JoltCab Drivers!',
        message: 'Your driver account has been created. Please upload your documents to get verified.',
        read: false
      });

      console.log('✅ [RegisterDriver] Welcome notification sent');

      // TODO: Enviar email de bienvenida
      // TODO: Enviar push notification

    } catch (notifError) {
      console.error('⚠️ [RegisterDriver] Error sending notification:', notifError);
      // No es crítico, continuamos
    }

    // PASO 5: Notificar a admin
    try {
      const Admin = mongoose.model('admin');
      const admins = await Admin.find({ type: 'admin' });

      for (const admin of admins) {
        await mongoose.model('notification').create({
          user: admin._id,
          type: 'admin',
          title: '👤 New Driver Registration',
          message: `${user.name || user.email} has registered as a driver`,
          priority: 'medium',
          read: false
        });
      }

      console.log('✅ [RegisterDriver] Admin notified');
    } catch (adminNotifError) {
      console.error('⚠️ [RegisterDriver] Error notifying admin:', adminNotifError);
      // No es crítico, continuamos
    }

    console.log('🎉 [RegisterDriver] Driver registration completed successfully');

    return res.json({
      success: true,
      message: 'Driver registration successful! Please upload your documents to complete verification.',
      next_step: 'document_upload',
      provider_id: user._id
    });

  } catch (error) {
    console.error('❌ [RegisterDriver] Unexpected error:', error);
    return res.status(500).json({
      success: false,
      error: 'Driver registration failed',
      details: error.message
    });
  }
};

/**
 * Obtener perfil de driver
 * GET /api/auth/driver-profile
 */
exports.getDriverProfile = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized'
      });
    }

    const Provider = mongoose.model('provider');
    const provider = await Provider.findOne({ user: req.user.id })
      .populate('service_type');

    if (!provider) {
      return res.status(404).json({
        success: false,
        error: 'Driver profile not found'
      });
    }

    return res.json({
      success: true,
      profile: {
        id: provider._id,
        vehicle: {
          make: provider.vehicle_make,
          model: provider.vehicle_model,
          year: provider.vehicle_year,
          color: provider.vehicle_color,
          plate: provider.vehicle_plate,
          seats: provider.vehicle_seats
        },
        service_type: provider.service_type,
        bank_details: {
          account_holder: provider.bank_account_holder,
          routing_number: provider.bank_routing_number ? '****' + provider.bank_routing_number.slice(-4) : null,
          account_number: provider.bank_account_number ? '****' + provider.bank_account_number.slice(-4) : null
        },
        status: provider.status,
        background_check_status: provider.background_check_status,
        rating: provider.rating,
        total_trips: provider.total_trips,
        is_online: provider.is_online
      }
    });

  } catch (error) {
    console.error('❌ Error getting driver profile:', error);
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
};
