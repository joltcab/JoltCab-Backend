/**
 * Upload Document Controller
 * Portado de Base44: uploadDocument.js
 * 
 * Sube documentos de drivers con verificación automática
 */

const mongoose = require('mongoose');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Configurar multer para subida de archivos
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = path.join(__dirname, '../../../uploads/documents');
    
    // Crear directorio si no existe
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB
  },
  fileFilter: function (req, file, cb) {
    const allowedTypes = /jpeg|jpg|png|pdf/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only images (JPEG, PNG) and PDF files are allowed'));
    }
  }
}).single('file');

/**
 * Upload document
 * POST /api/verification/upload-document
 */
exports.uploadDocument = async (req, res) => {
  try {
    // Usuario debe estar autenticado
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized'
      });
    }

    // Solo drivers pueden subir documentos (o admin)
    if (req.user.role !== 'provider' && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Only drivers can upload documents'
      });
    }

    // Procesar upload con multer
    upload(req, res, async function (err) {
      if (err) {
        console.error('❌ [UploadDocument] Upload error:', err);
        return res.status(400).json({
          success: false,
          error: err.message
        });
      }

      if (!req.file) {
        return res.status(400).json({
          success: false,
          error: 'No file uploaded'
        });
      }

      const { document_type, user_email } = req.body;
      const targetEmail = user_email || req.user.email;

      console.log('📄 [UploadDocument] Uploading document:', {
        type: document_type,
        user: targetEmail,
        file: req.file.filename
      });

      // Validar tipo de documento
      const validTypes = [
        'license_front',
        'license_back',
        'vehicle_registration',
        'vehicle_insurance',
        'selfie_with_id',
        'profile_photo'
      ];

      if (!document_type || !validTypes.includes(document_type)) {
        // Eliminar archivo subido
        fs.unlinkSync(req.file.path);
        
        return res.status(400).json({
          success: false,
          error: 'Invalid document type',
          valid_types: validTypes
        });
      }

      // Generar URL del archivo
      const file_url = `/uploads/documents/${req.file.filename}`;

      // Buscar o crear documento
      const ProviderDocument = mongoose.model('provider_document');
      const User = mongoose.model('user');
      
      const user = await User.findOne({ email: targetEmail });
      if (!user) {
        fs.unlinkSync(req.file.path);
        return res.status(404).json({
          success: false,
          error: 'User not found'
        });
      }

      // Buscar documento existente
      let document = await ProviderDocument.findOne({
        provider_id: user._id,
        document_type: document_type
      });

      if (document) {
        // Actualizar documento existente
        // Eliminar archivo anterior si existe
        if (document.file_url) {
          const oldFilePath = path.join(__dirname, '../../../', document.file_url);
          if (fs.existsSync(oldFilePath)) {
            fs.unlinkSync(oldFilePath);
          }
        }

        document.file_url = file_url;
        document.status = 'pending';
        document.rejection_reason = null;
        document.uploaded_at = new Date();
        await document.save();

        console.log('✅ [UploadDocument] Document updated:', document._id);
      } else {
        // Crear nuevo documento
        document = await ProviderDocument.create({
          provider_id: user._id,
          document_type: document_type,
          file_url: file_url,
          status: 'pending',
          uploaded_at: new Date()
        });

        console.log('✅ [UploadDocument] Document created:', document._id);
      }

      // TODO: Auto-verificar con IA
      const aiVerifiableTypes = ['license_front', 'vehicle_registration', 'vehicle_insurance'];
      
      if (aiVerifiableTypes.includes(document_type)) {
        console.log('🤖 [UploadDocument] AI verification available for', document_type);
        // TODO: Implementar verifyDocumentAI
      }

      // Notificar al usuario
      try {
        const Notification = mongoose.model('notification');
        await Notification.create({
          user: user._id,
          type: 'document_uploaded',
          title: '📄 Document Uploaded',
          message: `Your ${document_type.replace(/_/g, ' ')} has been uploaded and is pending review`,
          data: { document_id: document._id },
          read: false
        });
      } catch (notifError) {
        console.error('⚠️ Error creating notification:', notifError);
      }

      return res.json({
        success: true,
        document: {
          id: document._id,
          document_type: document.document_type,
          file_url: document.file_url,
          status: document.status,
          uploaded_at: document.uploaded_at
        },
        message: 'Document uploaded successfully'
      });
    });

  } catch (error) {
    console.error('❌ Upload document error:', error);
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * Get user documents
 * GET /api/verification/documents
 */
exports.getDocuments = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized'
      });
    }

    const ProviderDocument = mongoose.model('provider_document');
    const documents = await ProviderDocument.find({
      provider_id: req.user.id
    }).sort({ uploaded_at: -1 });

    return res.json({
      success: true,
      documents: documents.map(doc => ({
        id: doc._id,
        document_type: doc.document_type,
        file_url: doc.file_url,
        status: doc.status,
        rejection_reason: doc.rejection_reason,
        uploaded_at: doc.uploaded_at
      }))
    });

  } catch (error) {
    console.error('❌ Get documents error:', error);
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
};
