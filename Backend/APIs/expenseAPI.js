const express = require('express');
const { verifyToken } = require('../middlewares/verifyToken');
const ExpenseModel = require('../models/ExpenseModel');
const { syncUserBudgetState } = require('../services/budgetSyncService');

const expenseRouter = express.Router();

expenseRouter.use(verifyToken);

expenseRouter.get('/', async (req, res, next) => {
  try {
    const payload = await ExpenseModel.find({ userId: req.user.id }).sort({ date: -1 });
    res.status(200).json({ message: 'Expenses fetched', payload });
  } catch (err) {
    next(err);
  }
});

expenseRouter.post('/', async (req, res, next) => {
  try {
    const payload = await ExpenseModel.create({ ...req.body, userId: req.user.id });
    await syncUserBudgetState(req.user.id);
    res.status(201).json({ message: 'Expense created', payload });
  } catch (err) {
    next(err);
  }
});

expenseRouter.put('/:id', async (req, res, next) => {
  try {
    const payload = await ExpenseModel.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      req.body,
      { new: true },
    );

    if (!payload) {
      return res.status(404).json({ message: 'Expense not found' });
    }

    await syncUserBudgetState(req.user.id);

    res.status(200).json({ message: 'Expense updated', payload });
  } catch (err) {
    next(err);
  }
});

expenseRouter.delete('/:id', async (req, res, next) => {
  try {
    const payload = await ExpenseModel.findOneAndDelete({ _id: req.params.id, userId: req.user.id });

    if (!payload) {
      return res.status(404).json({ message: 'Expense not found' });
    }

    await syncUserBudgetState(req.user.id);

    res.status(200).json({ message: 'Expense deleted' });
  } catch (err) {
    next(err);
  }
});

module.exports = { expenseRouter };