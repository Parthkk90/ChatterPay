const express = require('express');
const dotenv = require('dotenv');
dotenv.config();

const { registerUser, sendPayment } = require('./aptosService');
const twilioClient = require('twilio')(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
const MessagingResponse = require('twilio').twiml.MessagingResponse;

const app = express();
const PORT = process.env.PORT || 3000;
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/', (req, res) => res.json({ message: 'ChatterPay Backend is running!', timestamp: new Date().toISOString() }));

app.post('/api/register', async (req, res) => {
  try {
    const { privateKeyHex, phone } = req.body;
    if (!privateKeyHex || !phone) return res.status(400).json({ error: 'privateKeyHex and phone required' });
    const tx = await registerUser(privateKeyHex, phone);
    res.json({ success: true, tx });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.post('/api/send', async (req, res) => {
  try {
    const { privateKeyHex, recipientPhone, amount } = req.body;
    if (!privateKeyHex || !recipientPhone || !amount) return res.status(400).json({ error: 'privateKeyHex, recipientPhone and amount required' });
    const tx = await sendPayment(privateKeyHex, recipientPhone, amount);
    res.json({ success: true, tx });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.post('/webhook', async (req, res) => {
  console.log('Webhook received:', req.body);
  
  // Get the sender's number and properly format it
  const from = req.body.From || req.body.from;
  const formattedFrom = formatWhatsAppNumber(from);
  const body = (req.body.Body || req.body.body || '').trim();
  
  console.log(`Formatted number: ${formattedFrom}, body: ${body}`);
  
  try {
    const parts = body.split(/\s+/);
    if (parts[0] && parts[0].toLowerCase() === 'pay' && parts.length === 3) {
      const recipientPhone = parts[1];
      const amount = parts[2];
      console.log(`Processing payment: ${amount} APT to ${recipientPhone}`);
      
      const serverKey = process.env.SERVER_PRIVATE_KEY;
      if (!serverKey) throw new Error('SERVER_PRIVATE_KEY not configured');
      
      // Send payment and get transaction hash
      const tx = await sendPayment(serverKey, recipientPhone, amount);
      console.log(`Payment transaction submitted: ${tx}`);
      
      // CHANGE THIS PART - Use TwiML directly instead of client.messages.create
      const explorer = `https://explorer.aptoslabs.com/txn/${tx}?network=testnet`;
      const twiml = new MessagingResponse();
      twiml.message(`✅ Payment of ${amount} APT to ${recipientPhone} sent!\n\nTransaction: ${tx.substring(0, 10)}...${tx.substring(tx.length-6)}\n\nExplorer: ${explorer}`);
      
      res.writeHead(200, {'Content-Type': 'text/xml'});
      return res.end(twiml.toString());
    }
    
    // For invalid commands
    const twiml = new MessagingResponse();
    twiml.message('Command format: PAY <phoneNumber> <amount>\nExample: PAY +919876543211 0.01');
    res.writeHead(200, {'Content-Type': 'text/xml'});
    return res.end(twiml.toString());
  } catch (e) {
    // For errors
    const twiml = new MessagingResponse();
    twiml.message(`❌ Error: ${e.message}\nPlease check that the recipient is registered and you have sufficient APT.`);
    res.writeHead(200, {'Content-Type': 'text/xml'});
    return res.end(twiml.toString());
  }
});

// Add this new endpoint near your other endpoints
app.get('/test-twilio', async (req, res) => {
  try {
    const result = await twilioClient.messages.create({ 
      from: `whatsapp:${process.env.TWILIO_PHONE_NUMBER}`, 
      to: 'whatsapp:+917499599105', 
      body: 'Test message from ChatterPay!' 
    });
    res.json({ success: true, sid: result.sid });
  } catch (e) {
    console.error('Twilio error:', e);
    res.status(500).json({ error: e.message, code: e.code });
  }
});

// Helper function to format WhatsApp numbers
function formatWhatsAppNumber(number) {
  if (!number) return null;
  let cleaned = number.replace('whatsapp:', '').trim();
  if (!cleaned.startsWith('+')) {
    cleaned = '+' + cleaned;
  }
  return `whatsapp:${cleaned}`;
}

app.listen(PORT, () => console.log(`Server listening on ${PORT}`));