const mongoose = require('mongoose');

const taxReportSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'users',
      required: true,
    },
    regime: {
      type: String,
      enum: ['old', 'new'],
      default: 'new',
    },
    taxableIncome: {
      type: Number,
      default: 0,
    },
    taxBeforeCess: {
      type: Number,
      default: 0,
    },
    cess: {
      type: Number,
      default: 0,
    },
    totalTax: {
      type: Number,
      default: 0,
    },
    deductions: {
      type: Number,
      default: 0,
    },
    breakdown: {
      type: Array,
      default: [],
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

const TaxReportModel = mongoose.model('taxreports', taxReportSchema);

module.exports = TaxReportModel;