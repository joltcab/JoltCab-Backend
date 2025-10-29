/**
 * AI Support Chatbot Controller
 */

const OpenAI = require('openai');
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

exports.chatWithSupport = async (req, res) => {
  try {
    const { message, conversation_history = [] } = req.body;
    if (!message) return res.status(400).json({ success: false, error: 'Message required' });

    const messages = [
      { role: 'system', content: 'You are a helpful customer support agent for JoltCab ride-sharing app. Be concise and friendly.' },
      ...conversation_history,
      { role: 'user', content: message }
    ];

    const completion = await openai.chat.completions.create({
      model: 'gpt-4',
      messages,
      temperature: 0.7,
      max_tokens: 200
    });

    const reply = completion.choices[0].message.content;

    return res.json({ success: true, reply, conversation_history: [...messages, { role: 'assistant', content: reply }] });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};
