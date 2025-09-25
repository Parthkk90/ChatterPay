# ChatterPay: WhatsApp-based Crypto Payments

![ChatterPay Banner](https://via.placeholder.com/800x200?text=ChatterPay:+Blockchain+Payments+via+WhatsApp)

## 📱 Overview

ChatterPay is a WhatsApp-based cryptocurrency payment system built on the Aptos blockchain. It enables users to send and receive APT tokens using simple WhatsApp commands, without needing to know blockchain addresses.

**Key Features:**
- Send crypto payments via WhatsApp messages
- Register phone numbers to blockchain addresses
- RESTful API for programmatic integration
- Real-time transaction confirmations
- Secure and private phone number mapping

## 🏗️ Architecture

ChatterPay consists of three main components:

1. **Smart Contract**: Move language contract on Aptos for phone registry and payments
2. **Backend Server**: Node.js/Express server handling API requests and WhatsApp webhooks
3. **WhatsApp Interface**: Twilio integration for messaging and commands

![Architecture Diagram](https://via.placeholder.com/800x400?text=ChatterPay+Architecture)

## 🚀 Getting Started

### Prerequisites

- Node.js v14+ and npm
- Aptos CLI installed and configured
- Twilio account with WhatsApp sandbox
- Aptos testnet account with APT tokens

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/Parthkk90/ChatterPay.git
   cd ChatterPay
   ```

2. **Install Dependencies**
   
   **Backend Dependencies:**
   ```bash
   cd backend
   npm install
   ```
   
   **Contract Dependencies (Aptos CLI):**
   ```bash
   # Install Aptos CLI if not already installed
   # For Windows (using PowerShell as Administrator):
   iwr "https://aptos.dev/scripts/install_cli.py" -useb | Select-Object -ExpandProperty Content | python3
   
   # For macOS/Linux:
   curl -fsSL "https://aptos.dev/scripts/install_cli.py" | python3
   ```

3. **Environment Setup**
   
   Create a `.env` file in the `backend` directory:
   ```bash
   cd backend
   # Create .env file with the following variables:
   ```
   
   **Required Environment Variables:**
   ```env
   # Aptos Configuration
   APTOS_NODE_URL=https://fullnode.testnet.aptoslabs.com/v1
   CONTRACT_ADDRESS=0x8541b65e57d7744df2e81ace0c3e23fe598f77063fc8d2829a62726a8a7a29df
   SERVER_PRIVATE_KEY=your_server_private_key_here
   
   # Twilio Configuration (for WhatsApp integration)
   TWILIO_ACCOUNT_SID=your_twilio_account_sid
   TWILIO_AUTH_TOKEN=your_twilio_auth_token
   TWILIO_PHONE_NUMBER=your_twilio_whatsapp_number
   
   # Server Configuration
   PORT=3000
   ```

### 🔑 Twilio WhatsApp Setup

1. **Create Twilio Account**
   - Sign up at [Twilio Console](https://console.twilio.com/)
   - Navigate to "Messaging" → "Try it out" → "Send a WhatsApp message"

2. **WhatsApp Sandbox Setup**
   - Get your sandbox WhatsApp number
   - Configure webhook URL: `https://your-domain.com/webhook`
   - For local development, use ngrok: `https://ngrok.com/`

3. **Get Twilio Credentials**
   - Account SID and Auth Token from Twilio Console Dashboard
   - WhatsApp sandbox phone number

### 🚀 Smart Contract Deployment

1. **Setup Aptos Account**
   ```bash
   # Initialize Aptos configuration
   aptos init
   
   # This will create ~/.aptos/config.yaml with your account details
   # Select testnet when prompted
   ```

2. **Fund Your Account**
   ```bash
   # Get testnet APT tokens
   aptos account fund-with-faucet --account default
   ```

3. **Deploy the Contract**
   ```bash
   cd contracts
   
   # Compile the contract
   aptos move compile
   
   # Deploy to testnet
   aptos move publish --named-addresses ChatterPay=default
   ```
   
   **Note:** After deployment, update the `CONTRACT_ADDRESS` in your `.env` file with the deployed contract address.

4. **Initialize the Registry**
   ```bash
   # Run the initialization script
   cd ../
   node chatterPay.js
   ```

## 🏃‍♂️ Running the Application

### Method 1: Manual Step-by-Step

1. **Start the Backend Server**
   ```bash
   cd backend
   npm start
   # or for development with auto-reload:
   npm run dev
   ```
   
   The server will start on `http://localhost:3000`

2. **Test the API Endpoints**
   ```bash
   # Test server status
   curl http://localhost:3000/
   
   # Register a user (replace with actual private key and phone)
   curl -X POST http://localhost:3000/api/register \
     -H "Content-Type: application/json" \
     -d '{"privateKeyHex":"your_private_key", "phone":"+1234567890"}'
   
   # Send payment
   curl -X POST http://localhost:3000/api/send \
     -H "Content-Type: application/json" \
     -d '{"privateKeyHex":"your_private_key", "recipientPhone":"+0987654321", "amount":"0.01"}'
   ```

3. **Setup WhatsApp Webhook (for local development)**
   ```bash
   # Install ngrok globally
   npm install -g ngrok
   
   # Expose local server to internet
   ngrok http 3000
   
   # Copy the https URL and configure it in Twilio Console
   # Webhook URL: https://your-ngrok-url.ngrok.io/webhook
   ```

### Method 2: Using Docker (Optional)

1. **Create Dockerfile for Backend**
   ```dockerfile
   FROM node:18-alpine
   WORKDIR /app
   COPY backend/package*.json ./
   RUN npm install
   COPY backend/ .
   EXPOSE 3000
   CMD ["npm", "start"]
   ```

2. **Build and Run**
   ```bash
   docker build -t chatterpay-backend .
   docker run -p 3000:3000 --env-file backend/.env chatterpay-backend
   ```

## 📱 Using ChatterPay via WhatsApp

Once everything is set up and running:

1. **Join Twilio WhatsApp Sandbox**
   - Send the join code to your Twilio WhatsApp number
   - Example: Send "join <your-sandbox-code>" to +1 415 523 8886

2. **Register Your Phone Number**
   - First, you need to register your phone with a blockchain address
   - Use the API or the provided script to register

3. **Send Payments via WhatsApp**
   - Use the command format: `PAY <recipient_phone> <amount>`
   - Example: `PAY +1234567890 0.01`

4. **WhatsApp Commands**
   ```
   PAY +1234567890 0.01    # Send 0.01 APT to +1234567890
   BALANCE                 # Check your balance (if implemented)
   HELP                    # Get help message (if implemented)
   ```

## 🧪 Testing the System

1. **Test Contract Functions**
   ```bash
   # Run the test script
   node chatterPay.js
   ```

2. **Test WhatsApp Integration**
   - Send a test message to your WhatsApp sandbox number
   - Check server logs for webhook activity

3. **Test API Endpoints**
   ```bash
   # Test Twilio integration
   curl http://localhost:3000/test-twilio
   ```

## 🔍 Troubleshooting

### Common Issues:

1. **Contract Address Not Set**
   - Make sure `CONTRACT_ADDRESS` in `.env` matches your deployed contract

2. **Twilio Webhook Not Working**
   - Verify webhook URL is accessible (use ngrok for local development)
   - Check Twilio console for webhook logs

3. **Phone Number Format Issues**
   - Use international format: +1234567890
   - Ensure consistent formatting across the system

4. **Insufficient APT Balance**
   - Fund your account using Aptos faucet: `aptos account fund-with-faucet --account default`

5. **Move Compilation Errors**
   - Ensure Aptos CLI is properly installed and updated
   - Check Move.toml configuration

### Debug Commands:

```bash
# Check Aptos CLI version
aptos --version

# Check account balance
aptos account balance --account default

# View deployed contract
aptos account list --query modules --account your_contract_address

# Check server logs
tail -f backend/server.log
```

## 📊 Project Structure

```
ChatterPay/
├── backend/                 # Node.js/Express server
│   ├── server.js           # Main server file
│   ├── aptosService.js     # Aptos blockchain integration
│   ├── package.json        # Backend dependencies
│   └── .env               # Environment variables
├── contracts/              # Move smart contracts
│   ├── sources/
│   │   └── phone_registry.move
│   ├── Move.toml          # Move project configuration
│   └── build/             # Compiled contracts
├── frontend/              # Frontend application (if needed)
├── docs/                  # Documentation
├── chatterPay.js         # Main initialization script
└── README.md             # This file
```

## 🔒 Security Considerations

- **Private Keys**: Never commit private keys to version control
- **Environment Variables**: Use secure methods to store sensitive data
- **Phone Number Hashing**: Phone numbers are hashed for privacy
- **Testnet Only**: This setup is for testnet only - additional security needed for mainnet

## 🚀 Next Steps

1. **Add Balance Check Feature**: Implement balance checking via WhatsApp
2. **Transaction History**: Add transaction history lookup
3. **Multi-coin Support**: Extend to support other Aptos tokens
4. **Web Dashboard**: Create a web interface for account management
5. **Security Audit**: Conduct thorough security review before mainnet deployment

## 📝 API Documentation

### Endpoints

#### `GET /`
- **Description**: Health check endpoint
- **Response**: Server status and timestamp

#### `POST /api/register`
- **Description**: Register a phone number with blockchain address
- **Body**: 
  ```json
  {
    "privateKeyHex": "0x...",
    "phone": "+1234567890"
  }
  ```

#### `POST /api/send`
- **Description**: Send APT to a phone number
- **Body**:
  ```json
  {
    "privateKeyHex": "0x...",
    "recipientPhone": "+1234567890",
    "amount": "0.01"
  }
  ```

#### `POST /webhook`
- **Description**: Twilio WhatsApp webhook
- **Used by**: Twilio to forward WhatsApp messages

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

---

For more detailed setup instructions, check the `docs/setup/SETUP.md` file.