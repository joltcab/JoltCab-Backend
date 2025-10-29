/**
 * AI Dynamic Pricing Controller
 */

const OpenAI = require('openai');
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

exports.calculateDynamicPrice = async (req, res) => {
  try {
    const { base_fare, distance_km, current_demand, available_drivers, weather, time_of_day } = req.body;

    const prompt = `You are a pricing AI for a ride-sharing app. Calculate optimal surge multiplier.
    
Base fare: $${base_fare}
Distance: ${distance_km}km
Current demand: ${current_demand} rides/hour
Available drivers: ${available_drivers}
Weather: ${weather || 'clear'}
Time: ${time_of_day || 'day'}

Respond with JSON: {"surge_multiplier": number, "reasoning": "brief explanation"}`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.3
    });

    const result = JSON.parse(completion.choices[0].message.content);
    const final_price = base_fare * result.surge_multiplier;

    return res.json({ success: true, surge_multiplier: result.surge_multiplier, final_price, reasoning: result.reasoning });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};
