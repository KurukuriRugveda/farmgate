// @desc    Get Market Insights & Trends (Simulated)
// @route   GET /api/market/trends
// @access  Private
const getMarketTrends = (req, res) => {
  try {
    // Simulated historical data for Recharts (7 days)
    const historicalData = [
      { date: 'Mon', Wheat: 2100, Rice: 2800, Cotton: 6000, Soybean: 4200 },
      { date: 'Tue', Wheat: 2150, Rice: 2820, Cotton: 6100, Soybean: 4150 },
      { date: 'Wed', Wheat: 2120, Rice: 2850, Cotton: 6050, Soybean: 4300 },
      { date: 'Thu', Wheat: 2180, Rice: 2900, Cotton: 6200, Soybean: 4350 },
      { date: 'Fri', Wheat: 2200, Rice: 2950, Cotton: 6250, Soybean: 4400 },
      { date: 'Sat', Wheat: 2250, Rice: 3000, Cotton: 6300, Soybean: 4350 },
      { date: 'Sun', Wheat: 2300, Rice: 3100, Cotton: 6400, Soybean: 4500 },
    ];

    // Current Market Summaries
    const marketSummaries = [
      { crop: 'Wheat', currentPrice: 2300, trend: '+4.5%', demand: 'High', aiInsight: 'Demand for Wheat is surging due to export opportunities. Hold for 2 days for peak price.' },
      { crop: 'Rice', currentPrice: 3100, trend: '+5.2%', demand: 'High', aiInsight: 'Rice prices are at a monthly high. Favorable time to accept offers.' },
      { crop: 'Cotton', currentPrice: 6400, trend: '+1.5%', demand: 'Moderate', aiInsight: 'Market is stable. Compare transport logistics before selling locally.' },
      { crop: 'Soybean', currentPrice: 4500, trend: '+3.4%', demand: 'High', aiInsight: 'Oil extraction demand is pushing prices up. Negotiate for 5% above market.' },
    ];

    res.json({
      historicalData,
      marketSummaries
    });
  } catch (error) {
    console.error("Market Trends Error:", error);
    res.status(500).json({ message: 'Server error while fetching market data' });
  }
};

module.exports = { getMarketTrends };
