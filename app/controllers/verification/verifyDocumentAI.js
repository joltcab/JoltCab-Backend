/**
 * Verify Document AI Controller
 * Portado de Base44: verifyDocumentAI.js
 * 
 * Verificación automática inteligente de documentos con OpenAI Vision
 * Extrae y valida:
 * - Fecha de vencimiento
 * - Número de documento
 * - Información personal
 * - Información del vehículo
 * - Validación de autenticidad
 */

const mongoose = require('mongoose');
const OpenAI = require('openai');
const path = require('path');
const fs = require('fs');

// Configurar OpenAI
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

/**
 * Verificar documento con IA
 * POST /api/verification/verify-document-ai
 */
exports.verifyDocumentAI = async (req, res) => {
  try {
    // Solo admins pueden verificar
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Admin access required'
      });
    }

    const { document_id } = req.body;

    if (!document_id) {
      return res.status(400).json({
        success: false,
        error: 'Missing document_id'
      });
    }

    console.log('🔍 [VerifyDocumentAI] Starting verification for:', document_id);

    // Obtener documento
    const ProviderDocument = mongoose.model('provider_document');
    const document = await ProviderDocument.findById(document_id);

    if (!document) {
      return res.status(404).json({
        success: false,
        error: 'Document not found'
      });
    }

    // Construir prompt según tipo de documento
    let prompt = '';
    
    if (document.document_type === 'license_front') {
      prompt = `Analyze this driver's license (front side) thoroughly and extract ALL information:

CRITICAL INFORMATION TO EXTRACT:
1. Full Name (exactly as shown)
2. Date of Birth (format: YYYY-MM-DD)
3. License Number / ID Number
4. Expiration Date (format: YYYY-MM-DD) - VERY IMPORTANT
5. Issue Date (format: YYYY-MM-DD)
6. State/Province/Country of Issue
7. License Class/Category
8. Address (if visible)

VALIDATION CHECKS:
1. Is the license currently expired? Check today's date vs expiration date
2. Is the text clearly readable and not blurred?
3. Does it appear to be a genuine government-issued document?
4. Are there any signs of tampering, photoshop, or forgery?

Respond ONLY with valid JSON in this exact format:
{
  "extracted_data": {
    "full_name": "string",
    "date_of_birth": "YYYY-MM-DD",
    "license_number": "string",
    "expiration_date": "YYYY-MM-DD",
    "issue_date": "YYYY-MM-DD",
    "state": "string",
    "license_class": "string",
    "address": "string or null"
  },
  "validation": {
    "is_expired": false,
    "days_until_expiry": 365,
    "is_readable": true,
    "is_genuine": true,
    "confidence_score": 0.95
  },
  "issues": [],
  "recommendation": "approve",
  "reasoning": "Document appears genuine and valid"
}`;
    } 
    else if (document.document_type === 'vehicle_registration') {
      prompt = `Analyze this vehicle registration document and extract ALL information:

CRITICAL INFORMATION:
1. Vehicle Make (Brand)
2. Vehicle Model
3. Vehicle Year
4. VIN (Vehicle Identification Number)
5. License Plate Number
6. Owner Name
7. Registration Expiration Date (format: YYYY-MM-DD)
8. State/Province of Registration
9. Vehicle Color

VALIDATION:
1. Is registration currently expired?
2. Is the document readable?
3. Does it appear genuine?

Respond ONLY with valid JSON:
{
  "extracted_data": {
    "vehicle_make": "string",
    "vehicle_model": "string",
    "vehicle_year": "string",
    "vin": "string",
    "plate_number": "string",
    "owner_name": "string",
    "expiration_date": "YYYY-MM-DD",
    "state": "string",
    "vehicle_color": "string or null"
  },
  "validation": {
    "is_expired": false,
    "days_until_expiry": 180,
    "is_readable": true,
    "is_genuine": true,
    "confidence_score": 0.90
  },
  "issues": [],
  "recommendation": "approve",
  "reasoning": "Document appears valid"
}`;
    }
    else if (document.document_type === 'vehicle_insurance') {
      prompt = `Analyze this vehicle insurance document and extract ALL information:

CRITICAL INFORMATION:
1. Insurance Company Name
2. Policy Number
3. Policy Holder Name
4. Coverage End Date / Expiration (format: YYYY-MM-DD)
5. Vehicle Information

VALIDATION:
1. Is insurance currently active/valid?
2. Is it expired?

Respond ONLY with valid JSON:
{
  "extracted_data": {
    "insurance_company": "string",
    "policy_number": "string",
    "policy_holder": "string",
    "expiration_date": "YYYY-MM-DD",
    "vehicle_info": "string"
  },
  "validation": {
    "is_active": true,
    "is_expired": false,
    "days_until_expiry": 90,
    "is_readable": true,
    "is_genuine": true,
    "confidence_score": 0.88
  },
  "issues": [],
  "recommendation": "approve",
  "reasoning": "Insurance appears valid"
}`;
    } else {
      return res.status(400).json({
        success: false,
        error: `AI verification not supported for ${document.document_type}`
      });
    }

    console.log('🤖 [VerifyDocumentAI] Calling OpenAI Vision...');

    // Leer imagen del documento
    const imagePath = path.join(__dirname, '../../../', document.file_url);
    const imageBuffer = fs.readFileSync(imagePath);
    const base64Image = imageBuffer.toString('base64');
    const mimeType = path.extname(imagePath) === '.pdf' ? 'application/pdf' : 'image/jpeg';

    // Llamar a OpenAI Vision
    const completion = await openai.chat.completions.create({
      model: 'gpt-4-vision-preview',
      messages: [
        {
          role: 'system',
          content: 'You are an expert document verification AI. Always respond with valid JSON.'
        },
        {
          role: 'user',
          content: [
            { type: 'text', text: prompt },
            {
              type: 'image_url',
              image_url: {
                url: `data:${mimeType};base64,${base64Image}`
              }
            }
          ]
        }
      ],
      max_tokens: 1000
    });

    const aiResponse = JSON.parse(completion.choices[0].message.content);

    console.log('✅ [VerifyDocumentAI] AI Response received');

    // Determinar nuevo estado
    let newStatus = 'pending';
    let rejectionReason = null;
    let isExpired = false;

    if (aiResponse.validation?.is_expired === true) {
      newStatus = 'expired';
      rejectionReason = 'Document is expired. Please upload a valid document.';
      isExpired = true;
    } else if (aiResponse.recommendation === 'approve' && aiResponse.validation.confidence_score > 0.80) {
      newStatus = 'approved';
    } else if (aiResponse.recommendation === 'reject') {
      newStatus = 'rejected';
      rejectionReason = aiResponse.issues.join(', ');
    }

    // Actualizar documento
    document.status = newStatus;
    document.rejection_reason = rejectionReason;
    document.ai_verification_data = JSON.stringify(aiResponse);
    document.expiry_date = aiResponse.extracted_data?.expiration_date || null;
    document.is_expired = isExpired;
    await document.save();

    console.log('✅ [VerifyDocumentAI] Document updated:', newStatus);

    // Notificar al usuario
    try {
      const User = mongoose.model('user');
      const user = await User.findById(document.provider_id);

      if (user) {
        const Notification = mongoose.model('notification');
        let notificationTitle = '';
        let notificationMessage = '';

        if (newStatus === 'approved') {
          notificationTitle = '✅ Document Approved';
          notificationMessage = `Your ${document.document_type.replace(/_/g, ' ')} has been verified successfully!`;
        } else if (newStatus === 'expired') {
          notificationTitle = '❌ Document Expired';
          notificationMessage = `Your ${document.document_type.replace(/_/g, ' ')} has expired. Please upload a new valid document.`;
        } else if (newStatus === 'rejected') {
          notificationTitle = '❌ Document Rejected';
          notificationMessage = `Your ${document.document_type.replace(/_/g, ' ')} was rejected: ${aiResponse.reasoning}`;
        } else {
          notificationTitle = '⏳ Document Under Review';
          notificationMessage = `Your ${document.document_type.replace(/_/g, ' ')} requires manual review.`;
        }

        await Notification.create({
          user: user._id,
          type: newStatus === 'approved' ? 'info' : 'alert',
          title: notificationTitle,
          message: notificationMessage,
          read: false
        });

        console.log('✅ [VerifyDocumentAI] User notified');
      }
    } catch (notifError) {
      console.error('⚠️ Error notifying user:', notifError);
    }

    return res.json({
      success: true,
      document_id: document._id,
      status: newStatus,
      is_expired: isExpired,
      expiry_date: aiResponse.extracted_data?.expiration_date,
      days_until_expiry: aiResponse.validation?.days_until_expiry,
      confidence: aiResponse.validation.confidence_score,
      extracted_data: aiResponse.extracted_data,
      issues: aiResponse.issues,
      recommendation: aiResponse.recommendation,
      reasoning: aiResponse.reasoning
    });

  } catch (error) {
    console.error('❌ AI verification error:', error);
    return res.status(500).json({
      success: false,
      error: error.message || 'AI verification failed'
    });
  }
};
