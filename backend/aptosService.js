const { AptosClient, AptosAccount, HexString } = require('aptos');
const crypto = require('crypto');
require('dotenv').config();

const NODE_URL = process.env.APTOS_NODE_URL || 'https://fullnode.testnet.aptoslabs.com/v1';
const CONTRACT = process.env.CONTRACT_ADDRESS;
const client = new AptosClient(NODE_URL);

function hashPhoneToBytes(phone) {
  const hex = crypto.createHash('sha256').update(phone).digest('hex');
  return Array.from(Buffer.from(hex, 'hex'));
}

async function submitPayload(signer, payload) {
  const txnRequest = await client.generateTransaction(signer.address(), payload);
  const signedTxn = await client.signTransaction(signer, txnRequest);
  const txRes = await client.submitTransaction(signedTxn);
  await client.waitForTransaction(txRes.hash);
  return txRes.hash;
}

async function registerUser(privateKeyHex, phone) {
  const acct = new AptosAccount(HexString.ensure(privateKeyHex).toUint8Array());
  const phoneBytes = hashPhoneToBytes(phone);
  const payload = {
    function: `${CONTRACT}::phone_registry::register_user`,
    type_arguments: [],
    arguments: [CONTRACT, phoneBytes],
  };
  return submitPayload(acct, payload);
}

async function sendPayment(privateKeyHex, recipientPhone, amountApt) {
  const acct = new AptosAccount(HexString.ensure(privateKeyHex).toUint8Array());
  const phoneBytes = hashPhoneToBytes(recipientPhone);
  const octas = Math.round(Number(amountApt) * 100_000_000);
  const payload = {
    function: `${CONTRACT}::phone_registry::send_payment`,
    type_arguments: [],
    arguments: [CONTRACT, phoneBytes, octas],
  };
  return submitPayload(acct, payload);
}

module.exports = { registerUser, sendPayment, hashPhoneToBytes };