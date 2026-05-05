
```javascript
const Anthropic = require("@anthropic-ai/sdk");
const fs = require("fs");
const readline = require("readline");

const client = new Anthropic();

const conversationHistory = [];

// Simulated portfolio data
let portfolio = {
  assets: [
    { symbol: "AAPL", name: "Apple Inc", shares: 10, buyPrice: 150, currentPrice: 180 },
    { symbol: "GOOGL", name: "Alphabet Inc", shares: 5, buyPrice: 2800, currentPrice: 2900 },
    { symbol: "MSFT", name: "Microsoft Corp", shares: 8, buyPrice: 300, currentPrice: 380 },
    { symbol: "TSLA", name: "Tesla Inc", shares: 3, buyPrice: 900, currentPrice: 950 },
    { symbol: "AMZN", name: "Amazon.com Inc", shares: 2, buyPrice: 3300, currentPrice: 3400 },
  ],
  cash: 50000,
  totalValue: 0,
};

function calculatePortfolioMetrics() {
  let totalValue = portfolio.cash;
  let totalInvested = 0;

  const assetDetails = portfolio.assets.map((asset) => {
    const currentValue = asset.shares * asset.currentPrice;
    const investedValue = asset.shares * asset.buyPrice;
    const gain = currentValue - investedValue;
    const gainPercent = (gain / investedValue) * 100;

    totalValue += currentValue;
    totalInvested += investedValue;

    return {
      ...asset,
      currentValue,
      investedValue,
      gain,
      gainPercent,
    };
  });

  const totalGain = totalValue - totalInvested;
  const totalGainPercent = totalInvested > 0 ? (totalGain / totalInvested) * 100 : 0;

  return {
    assets: assetDetails,
    cash: portfolio.cash,
    totalValue,
    totalInvested,
    totalGain,
    totalGainPercent,
    assetAllocation: calculateAssetAllocation(assetDetails, totalValue),
  };
}

function calculateAssetAllocation(assets, totalValue) {
  const allocation = {};
  allocation.Cash = {
    value: portfolio.cash,
    percentage: (portfolio.cash / totalValue) * 100,
  };

  assets.forEach((asset) => {
    allocation[asset.symbol] = {
      value: asset.currentValue,
      percentage: (asset.currentValue / totalValue) * 100,
      shares: asset.shares,
    };
  });

  return allocation;
}

function generateASCIIChart(title, data, maxValue) {
  const height = 8;
  const width = 40;
  const chart = [];

  chart.push(`\n${title}`);
  chart.push("=".repeat(width + 10));

  const max = Math.max(...data.map((d) => d.value), maxValue || 0);
  const scale = max > 0 ? height / max : 1;

  for (let row = height; row > 0; row--) {
    let line = `${(row * max) / height} |`;
    data.forEach((d) => {
      const barHeight = Math.round(d.value * scale);
      line += barHeight >= row ? "█" : " ";
    });
    chart.push(line);
  }

  chart.push("  +" + "-".repeat(data.length * 2));
  let labels = "   ";
  data.forEach((d) => {
    labels += d.label.substring(0, 2).padEnd(2);
  });
  chart.push(labels);

  return chart.join("\n");
}

function generatePortfolioReport() {
  const metrics = calculatePortfolioMetrics();

  let report = "\n" + "=".repeat(60) + "\n";
  report += "           INVESTMENT PORTFOLIO ANALYSIS REPORT\n";
  report += "=".repeat(60) + "\n\n";

  // Portfolio Summary
  report += "PORTFOLIO SUMMARY:\n";
  report += "-".repeat(60) + "\n";
  report += `Total Portfolio Value:    $${metrics.totalValue.toFixed(2)}\n`;
  report += `Total Invested:           $${metrics.totalInvested.toFixed(2)}\n`;
  report += `Total Gain/Loss:          $${metrics.totalGain.toFixed(2)}\n`;
  report += `Return:                   ${metrics.totalGainPercent.toFixed(2)}%\n`;
  report += `Available Cash:           $${metrics.cash.toFixed(2)}\n\n`;

  // Asset Details
  report += "INDIVIDUAL ASSETS:\n";
  report += "-".repeat(60) + "\n";
  report += "Symbol | Name              | Shares | Value     | Gain/Loss | Gain%\n";
  report += "-".repeat(60) + "\n";

  metrics.assets.forEach((asset) => {
    report += `${asset.symbol.padEnd(6)} | ${asset.name.padEnd(17)} | ${asset.shares
      .toString()
      .padEnd(6)} | $${asset.currentValue.toFixed(2).padEnd(8)} | $${asset.gain
      .toFixed(2)
      .padEnd(8)} | ${asset.gainPercent.toFixed(1)}%\n`;
  });

  // ASCII Charts
  report += "\n" + "=".repeat(60) + "\n";

  const priceData = metrics.assets.map((asset) => ({
    label: asset.symbol,
    value: asset.currentPrice,
  }));

  report += generateASCIIChart("CURRENT STOCK PRICES", priceData);

  const gainData = metrics.assets.map((asset) => ({
    label: asset.symbol,
    value: Math.max(0