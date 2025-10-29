/**
 * WhatsApp Webhook Controller
 */

exports.handleWebhook = async (req, res) => {
  try {
    const { Body, From } = req.body;
    
    console.log('WhatsApp message received:', { from: From, body: Body });

    // TODO: Process incoming WhatsApp messages
    // This would integrate with whatsappBooking for ride requests

    return res.status(200).send('OK');
  } catch (error) {
    console.error('WhatsApp webhook error:', error);
    return res.status(500).send('Error');
  }
};
