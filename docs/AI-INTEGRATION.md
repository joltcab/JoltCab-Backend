# AI Integration Guide - JoltCab

## Overview
JoltCab now includes AI-powered features using Replit AI Integrations (OpenAI GPT-4o/GPT-4o-mini). No API key configuration required - uses Replit credits automatically.

## Features

### 1. Dynamic Pricing (`/api/ai/dynamic-pricing`)
AI-powered surge pricing based on real-time demand, weather, and traffic conditions.

**Endpoint:** `POST /api/ai/dynamic-pricing`

**Request Body:**
```json
{
  "pickupLocation": {
    "lat": 37.7749,
    "lng": -122.4194,
    "address": "Market St, San Francisco, CA"
  },
  "dropoffLocation": {
    "lat": 37.8044,
    "lng": -122.2712,
    "address": "Oakland, CA"
  },
  "vehicleType": "standard",
  "estimatedDistance": 15.5,
  "estimatedDuration": 25
}
```

**Response:**
```json
{
  "success": true,
  "pricing": {
    "basePrice": 25.50,
    "surgeMultiplier": 1.3,
    "finalPrice": 33.15,
    "explanation": "Based on current high demand in downtown San Francisco and moderate traffic conditions, a 1.3x surge multiplier is recommended. Weather conditions are normal.",
    "factors": {
      "demand": "high",
      "weather": "normal",
      "traffic": "moderate"
    }
  }
}
```

### 2. Intelligent Driver Matching (`/api/ai/match-driver`)
AI-powered algorithm to match riders with the best available driver considering proximity, rating, experience, and traffic.

**Endpoint:** `POST /api/ai/match-driver`

**Request Body:**
```json
{
  "pickupLocation": {
    "lat": 37.7749,
    "lng": -122.4194
  },
  "availableDrivers": [
    {
      "id": "driver1",
      "name": "John Doe",
      "location": {
        "lat": 37.7750,
        "lng": -122.4195
      },
      "rating": 4.8,
      "completedTrips": 450,
      "vehicleType": "standard"
    },
    {
      "id": "driver2",
      "name": "Jane Smith",
      "location": {
        "lat": 37.7800,
        "lng": -122.4250
      },
      "rating": 4.9,
      "completedTrips": 620,
      "vehicleType": "premium"
    }
  ],
  "userPreferences": {
    "vehicleType": "standard",
    "priorityRating": true
  }
}
```

**Response:**
```json
{
  "success": true,
  "matchedDriver": {
    "id": "driver1",
    "name": "John Doe",
    "rating": 4.8,
    "estimatedArrival": 3,
    "matchScore": 95,
    "explanation": "Driver John Doe is the best match due to excellent proximity (0.1 km away, approximately 3 minutes), good rating (4.8 stars), and extensive experience (450 completed trips). Although Jane has a slightly higher rating, John's immediate availability makes him the optimal choice for your pickup location."
  }
}
```

### 3. Multilingual Support Chatbot (`/api/ai/support-chat`)
24/7 AI-powered technical support in Spanish and English with complete knowledge of JoltCab's features and functionalities.

**Endpoint:** `POST /api/ai/support-chat`

**Request Body:**
```json
{
  "message": "How do I cancel a trip?",
  "language": "en",
  "userRole": "User",
  "conversationHistory": []
}
```

**Response:**
```json
{
  "success": true,
  "response": "To cancel a trip in JoltCab:\n\n1. Open your active trip in the app\n2. Look for the 'Cancel Trip' button at the bottom\n3. Select a cancellation reason\n4. Confirm the cancellation\n\nNote: Cancellation fees may apply depending on timing:\n- Free cancellation within 5 minutes of booking\n- 50% charge if driver is more than 5 minutes away\n- Full charge if driver is less than 2 minutes away\n\nIf you're having issues canceling, you can also send 'cancelar' via WhatsApp if you booked through WhatsApp.\n\nIs there anything else I can help you with?"
}
```

**Spanish Example:**
```json
{
  "message": "¿Cómo puedo cambiar mi método de pago?",
  "language": "es",
  "userRole": "User",
  "conversationHistory": []
}
```

**Response:**
```json
{
  "success": true,
  "response": "Para cambiar tu método de pago en JoltCab:\n\n1. Ve a tu perfil en la aplicación\n2. Selecciona 'Métodos de Pago'\n3. Puedes agregar una nueva tarjeta o seleccionar un método existente\n4. Para eliminar una tarjeta, desliza hacia la izquierda sobre ella\n\nJoltCab acepta:\n- Tarjetas de crédito/débito (Visa, Mastercard, Amex)\n- Pagos con Stripe en 135+ monedas\n- Efectivo (en algunos mercados)\n\n¿Necesitas ayuda con algo más?"
}
```

## Integration Examples

### Express.js Integration
```javascript
const axios = require('axios');

// Get dynamic pricing for a trip
async function getDynamicPrice(tripData) {
  try {
    const response = await axios.post('http://localhost:5000/api/ai/dynamic-pricing', tripData);
    return response.data.pricing;
  } catch (error) {
    console.error('Error getting dynamic price:', error);
    return null;
  }
}

// Match driver for a trip
async function matchDriver(tripData) {
  try {
    const response = await axios.post('http://localhost:5000/api/ai/match-driver', tripData);
    return response.data.matchedDriver;
  } catch (error) {
    console.error('Error matching driver:', error);
    return null;
  }
}

// Support chat
async function getSupportResponse(message, language = 'en', userRole = 'User') {
  try {
    const response = await axios.post('http://localhost:5000/api/ai/support-chat', {
      message,
      language,
      userRole,
      conversationHistory: []
    });
    return response.data.response;
  } catch (error) {
    console.error('Error getting support response:', error);
    return null;
  }
}
```

### Frontend Integration (React/Vue)
```javascript
// Dynamic pricing on ride booking
const handleGetPrice = async (pickup, dropoff) => {
  const pricing = await fetch('/api/ai/dynamic-pricing', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      pickupLocation: pickup,
      dropoffLocation: dropoff,
      vehicleType: selectedVehicle,
      estimatedDistance: calculatedDistance,
      estimatedDuration: calculatedDuration
    })
  });
  
  const data = await pricing.json();
  setPrice(data.pricing.finalPrice);
  setSurgeExplanation(data.pricing.explanation);
};

// Support chat widget
const sendSupportMessage = async (message) => {
  const response = await fetch('/api/ai/support-chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message,
      language: currentLanguage,
      userRole: userRole,
      conversationHistory: chatHistory
    })
  });
  
  const data = await response.json();
  addMessageToChat(data.response);
};
```

## Architecture

### Service Files
- **`app/services/ai-client.js`** - Centralized OpenAI client with error handling
- **`app/services/ai-dynamic-pricing.js`** - Dynamic pricing logic
- **`app/services/ai-driver-matching.js`** - Driver matching algorithm
- **`app/services/ai-support-chatbot.js`** - Support chatbot with system knowledge

### API Routes
- **`app/routes/ai.js`** - AI endpoint definitions
- **`app/controllers/ai.js`** - Request handling and validation

## Error Handling

All AI endpoints return consistent error responses:

```json
{
  "success": false,
  "error": "Error message here",
  "details": "Additional details if available"
}
```

Common error codes:
- `400` - Invalid request data
- `500` - AI service error
- `503` - Service temporarily unavailable

## Configuration

### Replit AI Integrations
The system uses Replit's built-in AI integration, which:
- Requires no API key setup
- Automatically uses Replit credits
- Supports GPT-4o and GPT-4o-mini models
- Has built-in rate limiting and error handling

### Model Selection
- **GPT-4o-mini**: Used for most operations (faster, cost-effective)
- **GPT-4o**: Available for complex reasoning tasks

To change models, edit `app/services/ai-client.js`:
```javascript
const model = 'gpt-4o'; // or 'gpt-4o-mini'
```

## Testing

### Manual Testing with cURL

**Dynamic Pricing:**
```bash
curl -X POST http://localhost:5000/api/ai/dynamic-pricing \
  -H "Content-Type: application/json" \
  -d '{
    "pickupLocation": {"lat": 37.7749, "lng": -122.4194, "address": "San Francisco"},
    "dropoffLocation": {"lat": 37.8044, "lng": -122.2712, "address": "Oakland"},
    "vehicleType": "standard",
    "estimatedDistance": 15.5,
    "estimatedDuration": 25
  }'
```

**Driver Matching:**
```bash
curl -X POST http://localhost:5000/api/ai/match-driver \
  -H "Content-Type: application/json" \
  -d '{
    "pickupLocation": {"lat": 37.7749, "lng": -122.4194},
    "availableDrivers": [
      {"id": "d1", "name": "John", "location": {"lat": 37.7750, "lng": -122.4195}, "rating": 4.8, "completedTrips": 450}
    ]
  }'
```

**Support Chat:**
```bash
curl -X POST http://localhost:5000/api/ai/support-chat \
  -H "Content-Type: application/json" \
  -d '{
    "message": "How do I contact my driver?",
    "language": "en",
    "userRole": "User"
  }'
```

## Best Practices

1. **Caching**: Consider caching AI responses for similar requests to reduce costs
2. **Fallbacks**: Always have fallback logic if AI service is unavailable
3. **Rate Limiting**: Monitor API usage to avoid excessive costs
4. **Context**: Provide conversation history to support chatbot for better responses
5. **Validation**: Always validate input data before sending to AI endpoints

## Performance Considerations

- **Response Time**: Typical response time is 1-3 seconds
- **Concurrent Requests**: System handles multiple concurrent AI requests
- **Cost**: Each request uses Replit credits based on token usage
- **Optimization**: Uses streaming for chatbot (when implemented)

## Roadmap

### Planned Features
- [ ] Real-time streaming for support chat
- [ ] Predictive demand forecasting
- [ ] Driver performance insights
- [ ] Automated trip recommendations
- [ ] Voice-enabled support bot
- [ ] Integration with WhatsApp bot for AI-powered responses

## Support

For issues or questions:
1. Check server logs: `/tmp/logs/Server_*.log`
2. Review AI service logs in console
3. Verify Replit AI Integration is enabled in project settings
4. Check Replit credit balance

## License

This AI integration is part of the JoltCab platform and follows the same licensing terms.
