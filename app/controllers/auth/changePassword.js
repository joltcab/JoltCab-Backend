/**
 * Change Password Controller
 * Portado de Base44: changePassword.js
 * 
 * Cambia la contraseña del usuario validando la anterior
 */

const mongoose = require('mongoose');
const crypto = require('crypto');

/**
 * Cambiar contraseña
 * POST /api/auth/change-password
 */
exports.changePassword = async (req, res) => {
  try {
    // Usuario debe estar autenticado
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized'
      });
    }

    const { old_password, new_password } = req.body;

    console.log('🔐 [ChangePassword] User requesting password change:', req.user.email);

    // Validación
    if (!old_password || !new_password) {
      return res.status(400).json({
        success: false,
        error: 'Old password and new password are required'
      });
    }

    // Validar longitud de nueva contraseña
    if (new_password.length < 6) {
      return res.status(400).json({
        success: false,
        error: 'New password must be at least 6 characters'
      });
    }

    // Obtener usuario
    const User = mongoose.model('user');
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    // Verificar contraseña anterior (SHA-256 para compatibilidad con Base44)
    const oldPasswordHash = crypto
      .createHash('sha256')
      .update(old_password)
      .digest('hex');

    if (user.password !== oldPasswordHash) {
      console.log('❌ [ChangePassword] Old password incorrect');
      return res.status(401).json({
        success: false,
        error: 'Old password is incorrect'
      });
    }

    console.log('✅ [ChangePassword] Old password verified');

    // Hash de nueva contraseña
    const newPasswordHash = crypto
      .createHash('sha256')
      .update(new_password)
      .digest('hex');

    // Actualizar contraseña
    user.password = newPasswordHash;
    await user.save();

    console.log('✅ [ChangePassword] Password changed successfully');

    // Enviar notificación por email (opcional)
    try {
      const Notification = mongoose.model('notification');
      await Notification.create({
        user: user._id,
        type: 'security',
        title: '🔐 Password Changed',
        message: 'Your password has been changed successfully. If you did not make this change, please contact support immediately.',
        read: false
      });
    } catch (notifError) {
      console.error('⚠️ [ChangePassword] Error sending notification:', notifError);
      // No es crítico, continuamos
    }

    return res.json({
      success: true,
      message: 'Password changed successfully'
    });

  } catch (error) {
    console.error('❌ Change password error:', error);
    return res.status(500).json({
      success: false,
      error: error.message || 'Failed to change password'
    });
  }
};

/**
 * Solicitar reset de contraseña
 * POST /api/auth/forgot-password
 */
exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        error: 'Email is required'
      });
    }

    console.log('📧 [ForgotPassword] Password reset requested for:', email);

    const User = mongoose.model('user');
    const user = await User.findOne({ email: email.toLowerCase().trim() });

    // Por seguridad, siempre retornar éxito aunque el usuario no exista
    if (!user) {
      console.log('⚠️ [ForgotPassword] User not found, but returning success for security');
      return res.json({
        success: true,
        message: 'If the email exists, a password reset link has been sent'
      });
    }

    // Generar token de reset
    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenHash = crypto
      .createHash('sha256')
      .update(resetToken)
      .digest('hex');

    // Guardar token (expira en 1 hora)
    user.reset_password_token = resetTokenHash;
    user.reset_password_expires = Date.now() + 3600000; // 1 hora
    await user.save();

    console.log('✅ [ForgotPassword] Reset token generated');

    // TODO: Enviar email con link de reset
    // const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;
    // await sendEmail(user.email, 'Password Reset', resetUrl);

    return res.json({
      success: true,
      message: 'If the email exists, a password reset link has been sent',
      // En desarrollo, retornar el token (REMOVER EN PRODUCCIÓN)
      ...(process.env.NODE_ENV === 'development' && { reset_token: resetToken })
    });

  } catch (error) {
    console.error('❌ Forgot password error:', error);
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * Reset de contraseña con token
 * POST /api/auth/reset-password
 */
exports.resetPassword = async (req, res) => {
  try {
    const { token, new_password } = req.body;

    if (!token || !new_password) {
      return res.status(400).json({
        success: false,
        error: 'Token and new password are required'
      });
    }

    // Validar longitud
    if (new_password.length < 6) {
      return res.status(400).json({
        success: false,
        error: 'New password must be at least 6 characters'
      });
    }

    console.log('🔑 [ResetPassword] Attempting password reset with token');

    // Hash del token
    const resetTokenHash = crypto
      .createHash('sha256')
      .update(token)
      .digest('hex');

    // Buscar usuario con token válido
    const User = mongoose.model('user');
    const user = await User.findOne({
      reset_password_token: resetTokenHash,
      reset_password_expires: { $gt: Date.now() }
    });

    if (!user) {
      console.log('❌ [ResetPassword] Invalid or expired token');
      return res.status(400).json({
        success: false,
        error: 'Invalid or expired reset token'
      });
    }

    console.log('✅ [ResetPassword] Token valid, updating password');

    // Hash de nueva contraseña
    const newPasswordHash = crypto
      .createHash('sha256')
      .update(new_password)
      .digest('hex');

    // Actualizar contraseña y limpiar token
    user.password = newPasswordHash;
    user.reset_password_token = undefined;
    user.reset_password_expires = undefined;
    await user.save();

    console.log('✅ [ResetPassword] Password reset successfully');

    return res.json({
      success: true,
      message: 'Password reset successfully. You can now login with your new password.'
    });

  } catch (error) {
    console.error('❌ Reset password error:', error);
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
};
