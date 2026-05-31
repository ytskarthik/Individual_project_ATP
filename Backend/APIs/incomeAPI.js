const express = require('express');
const { verifyToken } = require('../middlewares/verifyToken');
const IncomeModel = require('../models/IncomeModel');
const { syncUserBudgetLimits } = require('../services/budgetSyncService');

const incomeRouter = express.Router();

incomeRouter.use(verifyToken);

incomeRouter.get('/', async (req, res, next) => {
  try {
    const payload = await IncomeModel.find({ userId: req.user.id }).sort({ date: -1 });
    res.status(200).json({ message: 'Income fetched', payload });
  } catch (err) {
    next(err);
  }
});

incomeRouter.post('/', async (req, res, next) => {
  try {
    const payload = await IncomeModel.create({ ...req.body, userId: req.user.id });
    await syncUserBudgetLimits(req.user.id);
    res.status(201).json({ message: 'Income created', payload });
  } catch (err) {
    next(err);
  }
});

incomeRouter.put('/:id', async (req, res, next) => {
  try {
    const payload = await IncomeModel.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      req.body,
      { new: true },
    );

    if (!payload) {
      return res.status(404).json({ message: 'Income not found' });
    }

    await syncUserBudgetLimits(req.user.id);

    res.status(200).json({ message: 'Income updated', payload });
  } catch (err) {
    next(err);
  }
});

incomeRouter.delete('/:id', async (req, res, next) => {
  try {
    const payload = await IncomeModel.findOneAndDelete({ _id: req.params.id, userId: req.user.id });

    if (!payload) {
      return res.status(404).json({ message: 'Income not found' });
    }

    await syncUserBudgetLimits(req.user.id);

    res.status(200).json({ message: 'Income deleted' });
  } catch (err) {
    next(err);
  }
});

module.exports = { incomeRouter };