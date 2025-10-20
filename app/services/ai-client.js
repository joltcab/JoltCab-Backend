/**
 * Cliente base de IA para JoltCab
 * Usa Replit AI Integrations (sin API key propia)
 */

const OpenAI = require('openai');

// This is using Replit's AI Integrations service, which provides OpenAI-compatible API access without requiring your own OpenAI API key.
// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user

// Make OpenAI optional - only initialize if API key is provided
let openai = null;
if (process.env.AI_INTEGRATIONS_OPENAI_API_KEY || process.env.OPENAI_API_KEY) {
  openai = new OpenAI({
    baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
    apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY || process.env.OPENAI_API_KEY
  });
  console.log('✅ OpenAI client initialized');
} else {
  console.log('⚠️  OpenAI API key not found - AI features will be disabled');
}

// Modelos disponibles
const MODELS = {
  GPT_5: 'gpt-5', // Mejor modelo - razonamiento complejo
  GPT_5_MINI: 'gpt-5-mini', // Más rápido y económico
  GPT_4O: 'gpt-4o', // Modelo anterior robusto
  GPT_4O_MINI: 'gpt-4o-mini' // Más económico para tareas simples
};

/**
 * Llamada simple al modelo de IA
 */
async function chatCompletion(messages, options = {}) {
  if (!openai) {
    return {
      success: false,
      error: 'OpenAI client not initialized - API key missing'
    };
  }

  try {
    const {
      model = MODELS.GPT_5_MINI,
      max_completion_tokens = 8192,
      response_format = null
    } = options;

    const params = {
      model,
      messages,
      max_completion_tokens
    };

    // Replit AI Integration solo soporta temperature=1 (default)
    // No especificamos temperature para usar el valor predeterminado

    // Agregar formato JSON si se especifica
    if (response_format) {
      params.response_format = response_format;
    }

    const response = await openai.chat.completions.create(params);
    
    return {
      success: true,
      content: response.choices[0].message.content,
      usage: response.usage,
      model: response.model
    };
  } catch (error) {
    console.error('Error en AI chatCompletion:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * Llamada con respuesta JSON estructurada
 */
async function chatCompletionJSON(messages, options = {}) {
  const result = await chatCompletion(messages, {
    ...options,
    response_format: { type: 'json_object' }
  });

  if (result.success) {
    try {
      result.data = JSON.parse(result.content);
    } catch (e) {
      result.success = false;
      result.error = 'Failed to parse JSON response';
    }
  }

  return result;
}

/**
 * Generar respuesta con streaming (para chatbots)
 */
async function chatCompletionStream(messages, onChunk, options = {}) {
  try {
    const {
      model = MODELS.GPT_5_MINI,
      temperature = 0.7
    } = options;

    const stream = await openai.chat.completions.create({
      model,
      messages,
      temperature,
      stream: true
    });

    let fullContent = '';

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content || '';
      if (content) {
        fullContent += content;
        if (onChunk) {
          onChunk(content);
        }
      }
    }

    return {
      success: true,
      content: fullContent
    };
  } catch (error) {
    console.error('Error en AI streaming:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * Obtener estadísticas de uso
 */
function getUsageStats(usage) {
  return {
    promptTokens: usage.prompt_tokens,
    completionTokens: usage.completion_tokens,
    totalTokens: usage.total_tokens,
    estimatedCost: calculateCost(usage)
  };
}

/**
 * Calcular costo estimado (basado en precios de GPT-4o-mini)
 */
function calculateCost(usage) {
  const INPUT_COST_PER_1M = 0.15; // $0.15 per 1M tokens
  const OUTPUT_COST_PER_1M = 0.60; // $0.60 per 1M tokens
  
  const inputCost = (usage.prompt_tokens / 1000000) * INPUT_COST_PER_1M;
  const outputCost = (usage.completion_tokens / 1000000) * OUTPUT_COST_PER_1M;
  
  return (inputCost + outputCost).toFixed(6);
}

module.exports = {
  openai,
  MODELS,
  chatCompletion,
  chatCompletionJSON,
  chatCompletionStream,
  getUsageStats,
  calculateCost
};
