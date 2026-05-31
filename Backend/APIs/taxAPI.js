const express = require('express');
const { verifyToken } = require('../middlewares/verifyToken');
const TaxReportModel = require('../models/TaxReportModel');
const { calculateIndianTax } = require('../services/taxService');

const taxRouter = express.Router();

taxRouter.use(verifyToken);

taxRouter.post('/calculate', async (req, res, next) => {
  try {
    const summary = calculateIndianTax(req.body);
    const payload = await TaxReportModel.create({ ...summary, userId: req.user.id });
    res.status(201).json({ message: 'Tax calculated', payload });
  } catch (err) {
    next(err);
  }
});

taxRouter.get('/history', async (req, res, next) => {
  try {
    const payload = await TaxReportModel.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.status(200).json({ message: 'Tax history fetched', payload });
  } catch (err) {
    next(err);
  }
});

module.exports = { taxRouter };