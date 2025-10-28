/**
 * Anti-Spam Middleware para JoltCab
 * Previene registros spam con validaciones de nombres, URLs, y patrones sospechosos
 */

// Patrones de spam comunes
const SPAM_PATTERNS = {
    // URLs y dominios
    urls: /https?:\/\/|www\.|\.com|\.net|\.org|\.info|\.xyz|\.click/gi,
    
    // Menciones de dinero/crédito
    money: /\$\d+|\d+\s*(usd|eur|gbp|credit|money|cash|prize|winner|claim)/gi,
    
    // Hashes y códigos sospechosos
    hashes: /[a-f0-9]{32,}|hs=|voim\d+/gi,
    
    // Caracteres repetidos sospechosos
    repeatedChars: /(.)\1{4,}|[*]{3,}|[х]{3,}|[_]{5,}/gi,
    
    // Palabras spam comunes
    spamWords: /\b(click here|confirm|verify|account|suspended|urgent|limited time|act now|congratulations|winner|free money|claim now|promociones)\b/gi,
    
    // Números de teléfono en nombres
    phoneInName: /\+?\d{10,}/g,
    
    // Emails en nombres
    emailInName: /@[a-z0-9.-]+\.[a-z]{2,}/gi,
    
    // HTML/Scripts
    htmlTags: /<[^>]+>|<script|javascript:|onclick=/gi,
    
    // Caracteres especiales excesivos
    specialChars: /[!@#$%^&*()_+=\[\]{};':"\\|,.<>\/?]{5,}/g
};

// Límites de longitud
const NAME_LIMITS = {
    MIN_LENGTH: 2,
    MAX_LENGTH: 50,
    MAX_WORDS: 4  // Máximo de palabras permitidas en un nombre
};

/**
 * Valida si un nombre contiene spam
 * @param {string} name - Nombre a validar
 * @returns {object} - {isValid: boolean, reason: string}
 */
function validateName(name) {
    if (!name || typeof name !== 'string') {
        return { isValid: false, reason: 'Nombre inválido o vacío' };
    }

    const trimmedName = name.trim();

    // Validar longitud
    if (trimmedName.length < NAME_LIMITS.MIN_LENGTH) {
        return { isValid: false, reason: 'El nombre es demasiado corto' };
    }

    if (trimmedName.length > NAME_LIMITS.MAX_LENGTH) {
        return { isValid: false, reason: `El nombre no puede exceder ${NAME_LIMITS.MAX_LENGTH} caracteres` };
    }

    // Validar número de palabras
    const words = trimmedName.split(/\s+/).filter(w => w.length > 0);
    if (words.length > NAME_LIMITS.MAX_WORDS) {
        return { isValid: false, reason: `El nombre no puede tener más de ${NAME_LIMITS.MAX_WORDS} palabras` };
    }

    // Detectar URLs
    if (SPAM_PATTERNS.urls.test(trimmedName)) {
        return { isValid: false, reason: 'El nombre no puede contener URLs o dominios web' };
    }

    // Detectar menciones de dinero
    if (SPAM_PATTERNS.money.test(trimmedName)) {
        return { isValid: false, reason: 'El nombre contiene contenido sospechoso relacionado con dinero' };
    }

    // Detectar hashes sospechosos
    if (SPAM_PATTERNS.hashes.test(trimmedName)) {
        return { isValid: false, reason: 'El nombre contiene códigos o hashes sospechosos' };
    }

    // Detectar caracteres repetidos
    if (SPAM_PATTERNS.repeatedChars.test(trimmedName)) {
        return { isValid: false, reason: 'El nombre contiene caracteres repetidos sospechosos' };
    }

    // Detectar palabras spam
    if (SPAM_PATTERNS.spamWords.test(trimmedName)) {
        return { isValid: false, reason: 'El nombre contiene palabras no permitidas' };
    }

    // Detectar teléfonos en nombres
    if (SPAM_PATTERNS.phoneInName.test(trimmedName)) {
        return { isValid: false, reason: 'El nombre no puede contener números de teléfono' };
    }

    // Detectar emails en nombres
    if (SPAM_PATTERNS.emailInName.test(trimmedName)) {
        return { isValid: false, reason: 'El nombre no puede contener direcciones de email' };
    }

    // Detectar HTML/Scripts
    if (SPAM_PATTERNS.htmlTags.test(trimmedName)) {
        return { isValid: false, reason: 'El nombre contiene código no permitido' };
    }

    // Detectar exceso de caracteres especiales
    if (SPAM_PATTERNS.specialChars.test(trimmedName)) {
        return { isValid: false, reason: 'El nombre contiene demasiados caracteres especiales' };
    }

    // Validar que contenga al menos algunas letras
    const letterCount = (trimmedName.match(/[a-zA-ZáéíóúñÁÉÍÓÚÑ]/g) || []).length;
    if (letterCount < 2) {
        return { isValid: false, reason: 'El nombre debe contener al menos 2 letras' };
    }

    return { isValid: true, reason: null };
}

/**
 * Middleware para validar registro anti-spam
 */
function antiSpamValidation(req, res, next) {
    const { first_name, last_name, name, email } = req.body;

    // Validar first_name si existe
    if (first_name) {
        const validation = validateName(first_name);
        if (!validation.isValid) {
            console.warn(`🚫 SPAM DETECTED - First Name: "${first_name}" - Reason: ${validation.reason}`);
            return res.status(400).json({
                success: false,
                error_code: 'INVALID_NAME',
                message: `Nombre inválido: ${validation.reason}`
            });
        }
    }

    // Validar last_name si existe
    if (last_name) {
        const validation = validateName(last_name);
        if (!validation.isValid) {
            console.warn(`🚫 SPAM DETECTED - Last Name: "${last_name}" - Reason: ${validation.reason}`);
            return res.status(400).json({
                success: false,
                error_code: 'INVALID_NAME',
                message: `Apellido inválido: ${validation.reason}`
            });
        }
    }

    // Validar name completo si existe (para rutas que usan 'name' en lugar de first_name/last_name)
    if (name) {
        const validation = validateName(name);
        if (!validation.isValid) {
            console.warn(`🚫 SPAM DETECTED - Name: "${name}" - Reason: ${validation.reason}`);
            return res.status(400).json({
                success: false,
                error_code: 'INVALID_NAME',
                message: `Nombre inválido: ${validation.reason}`
            });
        }
    }

    // Validar email básico (opcional, pero útil)
    if (email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            console.warn(`🚫 SPAM DETECTED - Invalid Email: "${email}"`);
            return res.status(400).json({
                success: false,
                error_code: 'INVALID_EMAIL',
                message: 'Email inválido'
            });
        }

        // Detectar emails spam comunes
        const spamEmailDomains = ['tempmail', 'throwaway', 'guerrillamail', '10minutemail'];
        const emailDomain = email.split('@')[1]?.toLowerCase();
        if (spamEmailDomains.some(spam => emailDomain?.includes(spam))) {
            console.warn(`🚫 SPAM DETECTED - Spam Email Domain: "${email}"`);
            return res.status(400).json({
                success: false,
                error_code: 'INVALID_EMAIL',
                message: 'Email temporal no permitido'
            });
        }
    }

    // Log de registro válido
    console.log(`✅ Anti-spam validation passed for: ${first_name || name} ${last_name || ''}`);
    
    next();
}

/**
 * Sanitizar nombre (limpiar y normalizar)
 */
function sanitizeName(name) {
    if (!name || typeof name !== 'string') return '';
    
    return name
        .trim()
        .replace(/\s+/g, ' ')  // Múltiples espacios a uno solo
        .replace(/[^\w\s\u00C0-\u017F-]/g, '')  // Solo letras, espacios y acentos
        .slice(0, NAME_LIMITS.MAX_LENGTH);  // Limitar longitud
}

module.exports = {
    antiSpamValidation,
    validateName,
    sanitizeName,
    SPAM_PATTERNS,
    NAME_LIMITS
};
