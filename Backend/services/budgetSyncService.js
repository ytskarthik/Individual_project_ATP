const mongoose = require('mongoose');
const IncomeModel = require('../models/IncomeModel');
const BudgetModel = require('../models/BudgetModel');
const ExpenseModel = require('../models/ExpenseModel');

function getExpenseMonth(expenseDate) {
  const date = new Date(expenseDate || Date.now());
  return date.toISOString().slice(0, 7);
}

function normalizeCategory(value) {
  return String(value || 'Other').trim().toLowerCase();
}

function makeBudgetKey(category, month) {
  return `${normalizeCategory(category)}::${String(month || '').trim().toLowerCase()}`;
}

async function getUserTotalIncome(userId) {
  const objectId = mongoose.Types.ObjectId.isValid(userId)
    ? new mongoose.Types.ObjectId(userId)
    : userId;

  const result = await IncomeModel.aggregate([
    { $match: { userId: objectId } },
    {
      $group: {
        _id: '$userId',
        totalIncome: { $sum: '$amount' },
      },
    },
  ]);

  return result[0]?.totalIncome || 0;
}

async function getUserTotalBudgetSpent(userId, month = '') {
  const objectId = mongoose.Types.ObjectId.isValid(userId)
    ? new mongoose.Types.ObjectId(userId)
    : userId;

  const match = { userId: objectId };

  if (month) {
    match.month = month;
  }

  const result = await BudgetModel.aggregate([
    { $match: match },
    {
      $group: {
        _id: '$userId',
        totalSpent: { $sum: '$spent' },
      },
    },
  ]);

  return result[0]?.totalSpent || 0;
}

async function getUserTotalBudgetLimit(userId, month = '') {
  const objectId = mongoose.Types.ObjectId.isValid(userId)
    ? new mongoose.Types.ObjectId(userId)
    : userId;

  const match = { userId: objectId };

  if (month) {
    match.month = month;
  }

  const result = await BudgetModel.aggregate([
    { $match: match },
    {
      $group: {
        _id: '$userId',
        totalLimit: { $sum: '$limit' },
      },
    },
  ]);

  return result[0]?.totalLimit || 0;
}

async function getUserRemainingIncome(userId, month = '') {
  const totalIncome = await getUserTotalIncome(userId);
  const totalSpent = await getUserTotalBudgetSpent(userId, month);
  return Math.max(0, totalIncome - totalSpent);
}

async function syncUserBudgetState(userId) {
  const objectId = mongoose.Types.ObjectId.isValid(userId)
    ? new mongoose.Types.ObjectId(userId)
    : userId;

  const budgets = await BudgetModel.find({ userId: objectId }).lean();
  const expenses = await ExpenseModel.find({ userId: objectId }).lean();

  const totalsByBudget = new Map();

  for (const expense of expenses) {
    const key = makeBudgetKey(expense.category, getExpenseMonth(expense.date));
    totalsByBudget.set(key, (totalsByBudget.get(key) || 0) + Number(expense.amount || 0));
  }

  await Promise.all(
    budgets.map((budget) => {
      const spent = totalsByBudget.get(makeBudgetKey(budget.category, budget.month)) || 0;
      return BudgetModel.updateOne(
        { _id: budget._id, userId: objectId },
        { $set: { spent } },
      );
    }),
  );

  return getUserRemainingIncome(userId);
}

module.exports = {
  getUserTotalIncome,
  getUserTotalBudgetSpent,
  getUserTotalBudgetLimit,
  getUserRemainingIncome,
  syncUserBudgetState,
  syncUserBudgetLimits: syncUserBudgetState,
};