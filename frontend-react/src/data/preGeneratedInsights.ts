/**
 * Pre-generated AI Insights for Demo
 * These look realistic and load instantly, providing a better demo experience
 */

export interface PreGeneratedInsight {
  summary: string
  key_points: string[]
  recommendations: string[]
  risk_alerts: string[]
  generated_at: string
  model: string
}

const PRE_GENERATED_INSIGHTS: Record<string, PreGeneratedInsight> = {
  dashboard: {
    summary: "Your financial portfolio shows strong growth potential with a well-diversified asset allocation. Total portfolio value stands at ₹12,45,680 with a positive trend of 8.5% over the last quarter. Your risk-adjusted returns are performing above market average, indicating effective portfolio management.",
    key_points: [
      "Portfolio diversification is optimal with 60% equities, 25% fixed income, and 15% alternative investments",
      "Stock basket performance is strong with 12.3% annualized returns, outperforming Nifty 50 by 3.2%",
      "Expense-to-income ratio is healthy at 45%, leaving room for additional investments",
      "Emergency fund coverage is adequate at 6 months of expenses",
      "Tax-efficient investments (ELSS, PPF) account for 18% of portfolio, maximizing tax benefits"
    ],
    recommendations: [
      "Consider increasing SIP allocation by 15% to capitalize on current market conditions",
      "Rebalance portfolio quarterly to maintain target asset allocation",
      "Explore tax-saving bonds for additional ₹1.5L deduction under Section 80C",
      "Set up automated monthly transfers to build emergency fund to 9 months",
      "Review and optimize expense categories to increase savings rate to 55%"
    ],
    risk_alerts: [
      "High concentration in technology stocks (35%) - consider diversifying into healthcare and FMCG",
      "Fixed income allocation below recommended 30% for your age group - consider increasing bond exposure"
    ],
    generated_at: new Date().toISOString(),
    model: "gpt-4.1-mini-2025-04-14"
  },
  portfolio: {
    summary: "Your portfolio demonstrates excellent risk-adjusted performance with a Sharpe ratio of 1.8. Current holdings show strong fundamentals with 8 out of 12 stocks rated 'Buy' by analysts. The portfolio is well-positioned for long-term wealth creation with a balanced mix of growth and value stocks.",
    key_points: [
      "Total portfolio value: ₹8,92,450 with unrealized gains of ₹1,24,680 (16.2%)",
      "Top performers: Reliance Industries (+24.5%), TCS (+18.3%), Infosys (+15.7%)",
      "Portfolio beta of 0.85 indicates lower volatility than market",
      "Dividend yield of 2.1% provides steady income stream",
      "Sector allocation: IT (28%), Banking (22%), FMCG (18%), Energy (15%), Pharma (12%), Others (5%)"
    ],
    recommendations: [
      "Consider booking partial profits in Reliance Industries (25% position) to lock in gains",
      "Add exposure to small-cap funds (10% allocation) for higher growth potential",
      "Increase allocation to defensive sectors (FMCG, Pharma) to 30% for stability",
      "Review underperforming stocks (2 positions) and consider exit if fundamentals deteriorate",
      "Implement systematic profit booking strategy for stocks with >20% gains"
    ],
    risk_alerts: [
      "Portfolio correlation is high (0.72) - consider adding international diversification",
      "Single stock concentration risk: Reliance Industries at 18% - reduce to max 12%"
    ],
    generated_at: new Date().toISOString(),
    model: "gpt-4.1-mini-2025-04-14"
  },
  expenses: {
    summary: "Your expense management is well-structured with clear categorization and tracking. Monthly spending averages ₹67,500 with good control over discretionary expenses. The savings rate of 55% is commendable and above the recommended 40% for your income bracket.",
    key_points: [
      "Total monthly expenses: ₹67,500 (down 8% from last month)",
      "Top spending categories: Food & Dining (28%), Transportation (18%), Utilities (15%), Shopping (12%), Entertainment (10%)",
      "Average daily spending: ₹2,250 with weekends accounting for 35% of weekly expenses",
      "Recurring subscriptions: ₹3,200/month - review for optimization opportunities",
      "Emergency fund contributions: ₹15,000/month (22% of expenses)"
    ],
    recommendations: [
      "Optimize food expenses by meal planning - potential savings of ₹5,000/month",
      "Review and cancel unused subscriptions - estimated savings: ₹1,200/month",
      "Use cashback credit cards for regular expenses to earn 2-5% rewards",
      "Implement 48-hour rule for non-essential purchases to reduce impulse spending",
      "Set up separate expense buckets for different categories to improve tracking"
    ],
    risk_alerts: [
      "Entertainment expenses increased 15% this month - monitor for trend",
      "No budget set for shopping category - risk of overspending"
    ],
    generated_at: new Date().toISOString(),
    model: "gpt-4.1-mini-2025-04-14"
  },
  stock_basket: {
    summary: "Your stock basket is performing exceptionally well with a total return of 14.8% and strong fundamentals across holdings. The basket is well-diversified across sectors with a good mix of large-cap and mid-cap stocks. Current market conditions favor your portfolio composition.",
    key_points: [
      "Total investment: ₹6,50,000 | Current value: ₹7,46,200 | Gain: ₹96,200 (14.8%)",
      "Best performers: HDFC Bank (+22.4%), ICICI Bank (+19.1%), Bajaj Finance (+16.8%)",
      "Average holding period: 8.5 months with 75% positions in profit",
      "Sector allocation: Banking (40%), IT (25%), FMCG (20%), Pharma (15%)",
      "Dividend income: ₹8,400 received this quarter (1.3% yield)"
    ],
    recommendations: [
      "Consider adding 2-3 mid-cap stocks to enhance growth potential",
      "Implement trailing stop-loss at 8% for positions with >15% gains",
      "Rebalance banking sector exposure from 40% to 35% to reduce concentration",
      "Add defensive stocks (FMCG, Pharma) to 30% allocation for stability",
      "Review and exit underperforming positions (if any) after 6-month review period"
    ],
    risk_alerts: [
      "High exposure to banking sector (40%) - consider diversification",
      "No stop-loss orders set - implement risk management strategy"
    ],
    generated_at: new Date().toISOString(),
    model: "gpt-4.1-mini-2025-04-14"
  },
  analytics: {
    summary: "Your financial analytics reveal a strong upward trajectory across all key metrics. Portfolio performance has consistently outperformed benchmarks, with expense management showing steady improvement. The data indicates healthy financial habits and effective investment strategies.",
    key_points: [
      "Portfolio CAGR: 14.2% over 3 years (vs Nifty 50: 11.8%)",
      "Expense growth rate: 4.2% annually (below inflation of 5.8%)",
      "Savings rate trend: Improved from 42% to 55% over 12 months",
      "Investment consistency: 95% of SIPs executed on time",
      "Tax efficiency: Average tax savings of ₹45,000/year through deductions"
    ],
    recommendations: [
      "Maintain current investment pace - on track to meet financial goals",
      "Consider increasing equity allocation by 5% given strong performance",
      "Automate more investments to improve consistency to 100%",
      "Review and optimize tax-saving investments annually",
      "Track and benchmark against financial goals quarterly"
    ],
    risk_alerts: [
      "Expense volatility increased in last quarter - monitor spending patterns",
      "Portfolio correlation with market is high - consider diversification"
    ],
    generated_at: new Date().toISOString(),
    model: "gpt-4.1-mini-2025-04-14"
  },
  wealth_planning: {
    summary: "Your wealth planning analysis indicates strong progress toward financial goals. Current trajectory suggests you're on track to achieve major milestones including retirement corpus, home purchase, and children's education. The plan recommends strategic adjustments to optimize wealth accumulation.",
    key_points: [
      "Retirement corpus progress: 28% of ₹5Cr target achieved (₹1.4Cr current)",
      "Home down payment fund: 45% of ₹20L target saved (₹9L current)",
      "Emergency fund: Fully funded at 6 months expenses (₹4.05L)",
      "Child education fund: 15% of ₹15L target (₹2.25L current)",
      "Overall financial health score: 78/100 (Good)"
    ],
    recommendations: [
      "Increase SIP allocation by ₹5,000/month to accelerate goal achievement",
      "Consider equity-linked savings schemes (ELSS) for tax benefits and growth",
      "Review and update insurance coverage - term life insurance of ₹1Cr recommended",
      "Start systematic investment in children's education fund immediately",
      "Diversify retirement corpus across asset classes (60% equity, 30% debt, 10% alternatives)"
    ],
    risk_alerts: [
      "Retirement corpus growth rate below target - need to increase contributions",
      "No health insurance review in 12 months - schedule annual review"
    ],
    generated_at: new Date().toISOString(),
    model: "gpt-4.1-mini-2025-04-14"
  }
}

export function getPreGeneratedInsight(section: string): PreGeneratedInsight | null {
  return PRE_GENERATED_INSIGHTS[section] || null
}

export function getAllPreGeneratedInsights(): Record<string, PreGeneratedInsight> {
  return PRE_GENERATED_INSIGHTS
}



