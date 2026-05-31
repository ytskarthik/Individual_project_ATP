const express = require('express');

const commonRouter = express.Router();

commonRouter.get('/health', (req, res) => {
  res.status(200).json({ message: 'Indian Tax & Expense Planner backend is running' });
});

module.exports = { commonRouter };