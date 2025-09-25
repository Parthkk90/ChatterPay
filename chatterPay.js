const { AptosClient, AptosAccount, FaucetClient, HexString, TxnBuilderTypes } = require('aptos');
const dotenv = require('dotenv');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

dotenv.config();

// Configuration
const NODE_URL = process.env.APTOS_NODE_URL || 'https://fullnode.testnet.aptoslabs.com/v1';
const FAUCET_URL = 'https://faucet.testnet.aptoslabs.com';
const CONTRACT_ADDRESS = process.env.CONTRACT_ADDRESS || '0xcafe'; // Update with actual address after deployment

// Initialize clients
const client = new AptosClient(NODE_URL);
const faucetClient = new FaucetClient(NODE_URL, FAUCET_URL);

// Helper: Create account or load from file
async function getOrCreateAccount(name) {
    const filePath = path.join(__dirname, `${name}_key.txt`);
    
    try {
        if (fs.existsSync(filePath)) {
            const privateKeyHex = fs.readFileSync(filePath, 'utf8').trim();
            const privateKeyBytes = HexString.ensure(privateKeyHex).toUint8Array();
            return new AptosAccount(privateKeyBytes);
        }
    } catch (error) {
        console.log(`Could not load account from file: ${error.message}`);
    }
    
    // Create new account
    const account = new AptosAccount();
    fs.writeFileSync(filePath, HexString.fromUint8Array(account.signingKey.secretKey).toString());
    console.log(`Created new account: ${account.address()}`);
    
    // Fund account on testnet
    await faucetClient.fundAccount(account.address(), 100_000_000);
    console.log(`Funded account with 1 APT`);
    
    return account;
}

// Helper: Hash phone number for privacy
function hashPhoneNumber(phone) {
    return crypto.createHash('sha256').update(phone).digest();
}

// Initialize registry (deploy contract first)
async function initializeRegistry(deployerAccount) {
    console.log('Initializing registry...');
    
    const payload = {
        function: `${CONTRACT_ADDRESS}::phone_registry::init_registry`,
        type_arguments: [],
        arguments: []
    };
    
    try {
        const txnHash = await client.generateTransaction(deployerAccount.address(), payload);
        const signedTxn = await client.signTransaction(deployerAccount, txnHash);
        const transactionRes = await client.submitTransaction(signedTxn);
        await client.waitForTransaction(transactionRes.hash);
        console.log(`Registry initialized! Transaction hash: ${transactionRes.hash}`);
    } catch (error) {
        console.error(`Error initializing registry: ${error.message}`);
    }
}

// Register user
async function registerUser(userAccount, phoneNumber) {
    console.log(`Registering user ${userAccount.address()} with phone...`);
    
    // Hash the phone number for privacy
    const phoneHash = Array.from(hashPhoneNumber(phoneNumber));
    
    const payload = {
        function: `${CONTRACT_ADDRESS}::phone_registry::register_user`,
        type_arguments: [],
        arguments: [
            CONTRACT_ADDRESS,
            phoneHash
        ]
    };
    
    try {
        const txnHash = await client.generateTransaction(userAccount.address(), payload);
        const signedTxn = await client.signTransaction(userAccount, txnHash);
        const transactionRes = await client.submitTransaction(signedTxn);
        await client.waitForTransaction(transactionRes.hash);
        console.log(`User registered! Transaction hash: ${transactionRes.hash}`);
    } catch (error) {
        console.error(`Error registering user: ${error.message}`);
    }
}

// Update user's phone
async function updateUser(userAccount, newPhoneNumber) {
    console.log(`Updating phone for user ${userAccount.address()}...`);
    
    // Hash the phone number for privacy
    const phoneHash = Array.from(hashPhoneNumber(newPhoneNumber));
    
    const payload = {
        function: `${CONTRACT_ADDRESS}::phone_registry::update_user`,
        type_arguments: [],
        arguments: [
            CONTRACT_ADDRESS,
            phoneHash
        ]
    };
    
    try {
        const txnHash = await client.generateTransaction(userAccount.address(), payload);
        const signedTxn = await client.signTransaction(userAccount, txnHash);
        const transactionRes = await client.submitTransaction(signedTxn);
        await client.waitForTransaction(transactionRes.hash);
        console.log(`User updated! Transaction hash: ${transactionRes.hash}`);
    } catch (error) {
        console.error(`Error updating user: ${error.message}`);
    }
}

// Send payment
async function sendPayment(senderAccount, recipientPhoneNumber, amount) {
    console.log(`Sending ${amount} APT to phone ${recipientPhoneNumber}...`);
    
    // Hash the recipient's phone number
    const phoneHash = Array.from(hashPhoneNumber(recipientPhoneNumber));
    
    const payload = {
        function: `${CONTRACT_ADDRESS}::phone_registry::send_payment`,
        type_arguments: [],
        arguments: [
            CONTRACT_ADDRESS,
            phoneHash,
            amount
        ]
    };
    
    try {
        const txnHash = await client.generateTransaction(senderAccount.address(), payload);
        const signedTxn = await client.signTransaction(senderAccount, txnHash);
        const transactionRes = await client.submitTransaction(signedTxn);
        await client.waitForTransaction(transactionRes.hash);
        console.log(`Payment sent! Transaction hash: ${transactionRes.hash}`);
    } catch (error) {
        console.error(`Error sending payment: ${error.message}`);
    }
}

// Main demo function
async function runDemo() {
    try {
        console.log('ChatterPay SDK Demo Starting...');
        
        // Set up accounts
        const deployer = await getOrCreateAccount('deployer');
        const alice = await getOrCreateAccount('alice');
        const bob = await getOrCreateAccount('bob');
        
        // Initialize registry (do this after contract deployment)
        await initializeRegistry(deployer);
        
        // Register users with their phone numbers
        await registerUser(alice, '+14155551111');
        await registerUser(bob, '+14155552222');
        
        // Update Alice's phone number
        await updateUser(alice, '+14155553333');
        
        // Alice sends payment to Bob
        await sendPayment(alice, '+14155552222', 50_000_000); // 0.5 APT
        
        console.log('Demo completed successfully!');
    } catch (error) {
        console.error(`Demo failed: ${error.message}`);
    }
}

// Run the demo
runDemo();