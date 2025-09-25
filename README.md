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
   git clone https://github.com/yourusername/chatterpay.git
   cd chatterpay