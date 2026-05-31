function getNewRegimeTax(taxableIncome) {
  const slabs = [
    { limit: 300000, rate: 0 },
    { limit: 600000, rate: 0.05 },
    { limit: 900000, rate: 0.1 },
    { limit: 1200000, rate: 0.15 },
    { limit: 1500000, rate: 0.2 },
    { limit: Infinity, rate: 0.3 },
  ];

  let remainingIncome = Math.max(0, taxableIncome);
  let previousLimit = 0;
  let taxBeforeCess = 0;
  const breakdown = [];

  for (const slab of slabs) {
    if (remainingIncome <= 0) {
      break;
    }

    const taxablePart = Math.min(remainingIncome, slab.limit - previousLimit);
    const slabTax = taxablePart * slab.rate;

    breakdown.push({
      range: `${previousLimit}-${slab.limit}`,
      taxablePart,
      rate: slab.rate,
      tax: slabTax,
    });

    taxBeforeCess += slabTax;
    remainingIncome -= taxablePart;
    previousLimit = slab.limit;
  }

  return { taxBeforeCess, breakdown };
}

function getOldRegimeTax(taxableIncome) {
  const slabs = [
    { limit: 250000, rate: 0 },
    { limit: 500000, rate: 0.05 },
    { limit: 1000000, rate: 0.2 },
    { limit: Infinity, rate: 0.3 },
  ];

  let remainingIncome = Math.max(0, taxableIncome);
  let previousLimit = 0;
  let taxBeforeCess = 0;
  const breakdown = [];

  for (const slab of slabs) {
    if (remainingIncome <= 0) {
      break;
    }

    const taxablePart = Math.min(remainingIncome, slab.limit - previousLimit);
    const slabTax = taxablePart * slab.rate;

    breakdown.push({
      range: `${previousLimit}-${slab.limit}`,
      taxablePart,
      rate: slab.rate,
      tax: slabTax,
    });

    taxBeforeCess += slabTax;
    remainingIncome -= taxablePart;
    previousLimit = slab.limit;
  }

  return { taxBeforeCess, breakdown };
}

function calculateIndianTax({ annualIncome = 0, deductions = 0, regime = 'new' }) {
  const taxableIncome = Math.max(0, Number(annualIncome) - Number(deductions));
  const calculator = regime === 'old' ? getOldRegimeTax : getNewRegimeTax;
  const { taxBeforeCess, breakdown } = calculator(taxableIncome);
  const cess = taxBeforeCess * 0.04;
  const totalTax = taxBeforeCess + cess;

  return {
    regime,
    taxableIncome,
    taxBeforeCess,
    cess,
    totalTax,
    deductions: Number(deductions),
    breakdown,
  };
}

module.exports = { calculateIndianTax };