/**
 * Verify Selfie ID Controller
 */

const OpenAI = require('openai');
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

exports.verifySelfieID = async (req, res) => {
  try {
    const { selfie_url, id_photo_url } = req.body;
    if (!selfie_url || !id_photo_url) return res.status(400).json({ success: false, error: 'Selfie and ID photo required' });

    const prompt = `Compare these two images and determine if they show the same person. Respond with JSON: {"match": boolean, "confidence": number, "reasoning": "brief explanation"}`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4-vision-preview',
      messages: [{
        role: 'user',
        content: [
          { type: 'text', text: prompt },
          { type: 'image_url', image_url: { url: selfie_url } },
          { type: 'image_url', image_url: { url: id_photo_url } }
        ]
      }],
      max_tokens: 300
    });

    const result = JSON.parse(completion.choices[0].message.content);

    return res.json({ success: true, verification: result });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};
