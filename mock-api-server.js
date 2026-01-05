const express = require('express');
const app = express();
const PORT = 3000;

app.use(express.json());

// POST /banking/transactions - Initiate Fund Transfer
app.post('/transactions', (req, res) => {
  const { from_account, to_account, amount, currency } = req.body;

  // Check for insufficient funds
  if (amount > 1500.75) {
    return res.status(400).json({
      success: false,
      error: 'Insufficient funds',
      current_balance: 50.0
    });
  }

  // Success response
  res.status(200).json({
    transaction_id: `TXN${Math.floor(Math.random() * 1000000)}`,
    success: true,
    new_balance: 1500.75 - amount,
    timestamp: new Date().toISOString()
  });
});

// GET /banking/accounts/:account_id/balance - Get Account Balance
app.get('/accounts/:account_id/balance', (req, res) => {
  const { account_id } = req.params;
  
  res.status(200).json({
    account_id: account_id,
    balance: 1500.75,
    currency: 'USD',
    last_updated: new Date().toISOString()
  });
});

// GET /banking/transactions/:transaction_id - Get Transaction Details
app.get('/transactions/:transaction_id', (req, res) => {
  const { transaction_id } = req.params;
  
  res.status(200).json({
    transaction_id: transaction_id,
    from_account: 'ACC001',
    to_account: 'ACC002',
    amount: 100.5,
    currency: 'USD',
    status: 'completed',
    timestamp: new Date().toISOString()
  });
});

app.listen(PORT, () => {
  console.log(`Mock API server running at http://localhost:${PORT}`);
  console.log('API endpoints available:');
  console.log('- POST   http://localhost:3000/banking/transactions');
  console.log('- GET    http://localhost:3000/banking/accounts/:account_id/balance');
  console.log('- GET    http://localhost:3000/banking/transactions/:transaction_id');
});