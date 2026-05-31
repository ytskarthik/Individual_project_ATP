const express = require('express');
const { verifyToken } = require('../middlewares/verifyToken');
const BudgetModel = require('../models/BudgetModel');
const { getUserRemainingIncome, syncUserBudgetState } = require('../services/budgetSyncService');

const budgetRouter = express.Router();

function getCurrentMonthValue() {
  return new Date().toISOString().slice(0, 7);
}

budgetRouter.use(verifyToken);

budgetRouter.get('/', async (req, res, next) => {
  try {
    const payload = await BudgetModel.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.status(200).json({ message: 'Budgets fetched', payload });
  } catch (err) {
    next(err);
  }
});

budgetRouter.post('/', async (req, res, next) => {
  try {
    const currentMonth = getCurrentMonthValue();
    const requestedLimit = Number(req.body.limit);
    const targetMonth = req.body.month || currentMonth;
    const remainingIncome = await getUserRemainingIncome(req.user.id, targetMonth);

    if (req.body.month && req.body.month < currentMonth) {
      return res.status(400).json({
        message: 'Budget month cannot be earlier than the current month',
      });
    }

    if (!Number.isFinite(requestedLimit) || requestedLimit <= 0) {
      return res.status(400).json({
        message: 'Budget amount must be greater than zero',
      });
    }

    if (remainingIncome <= 0) {
      return res.status(400).json({
        message: 'No remaining balance available to create a new budget',
      });
    }

    if (requestedLimit > remainingIncome) {
      return res.status(400).json({
        message: 'Budget amount exceeds remaining income',
      });
    }

    const payload = await BudgetModel.create({
      ...req.body,
      limit: requestedLimit,
      spent: 0,
      userId: req.user.id,
    });

    await syncUserBudgetState(req.user.id);

    res.status(201).json({ message: 'Budget created', payload });
  } catch (err) {
    next(err);
  }
});

budgetRouter.delete('/:id', async (req, res, next) => {
  try {
    const payload = await BudgetModel.findOneAndDelete({ _id: req.params.id, userId: req.user.id });

    if (!payload) {
      return res.status(404).json({ message: 'Budget not found' });
    }

    await syncUserBudgetState(req.user.id);

    res.status(200).json({ message: 'Budget deleted' });
  } catch (err) {
    next(err);
  }
});

module.exports = { budgetRouter };