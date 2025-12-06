import { useState } from 'react'
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  Grid,
  Chip,
  CircularProgress,
  Alert,
  LinearProgress,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Divider,
  Paper,
  List,
  ListItem,
  ListItemText,
} from '@mui/material'
import {
  TrendingUp,
  Assessment,
  AccountBalance,
  Savings,
  Calculate,
  Lightbulb,
  ExpandMore,
  CheckCircle,
  Warning,
  Info,
} from '@mui/icons-material'
import { useQuery, useMutation } from '@tanstack/react-query'
import axios from 'axios'
import { API_BASE } from '../config/api'
import { tradingColors } from '../theme/tradingViewTheme'
import AIInsights from './AIInsights'

const USER_ID = 1 // Rahul Bharath's user ID

export default function WealthPlanning() {
  const [expandedSection, setExpandedSection] = useState<string | false>('assessment')

  const { data: wealthPlan, isLoading, refetch, error } = useQuery({
    queryKey: ['wealthPlan', USER_ID],
    queryFn: async () => {
      try {
        const response = await axios.post(`${API_BASE}/wealth-planning/generate`, {
          user_id: USER_ID,
          goals: [
            "Build emergency fund of ₹3,00,000",
            "Save for house down payment - ₹20,00,000 in 5 years",
            "Retirement corpus of ₹5,00,00,000 by age 60",
            "Child's education fund - ₹15,00,000 in 10 years"
          ]
        })
        return response.data
      } catch (err: any) {
        // Return error data instead of throwing
        return {
          plan: {
            assessment: {
              financial_health_score: 0,
              summary: err.response?.data?.detail || "Failed to generate wealth plan. Please check if OPENAI_API_KEY is configured.",
              strengths: [],
              areas_for_improvement: ["Set OPENAI_API_KEY environment variable", "Restart the backend server"]
            },
            error: err.message,
            generated_at: new Date().toISOString(),
            model: "error"
          },
          financial_summary: {
            total_portfolio_value: 0,
            stock_basket_value: 0,
            mutual_funds_value: 0,
            monthly_expenses: 0,
            estimated_monthly_income: 0
          }
        }
      }
    },
    retry: false, // Don't retry on error
  })

  const { data: mutualFunds } = useQuery({
    queryKey: ['mutualFunds', USER_ID],
    queryFn: async () => {
      const response = await axios.get(`${API_BASE}/wealth-planning/mutual-funds/${USER_ID}`)
      return response.data
    },
  })

  const formatCurrency = (value: number) => {
    return `₹${value.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`
  }

  const handleSectionChange = (section: string) => (event: React.SyntheticEvent, isExpanded: boolean) => {
    setExpandedSection(isExpanded ? section : false)
  }

  if (isLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    )
  }

  if (!wealthPlan) {
    return (
      <Box>
        <Typography variant="h4" sx={{ fontWeight: 700, mb: 4, color: tradingColors.textPrimary }}>
          Wealth Planning
        </Typography>
        <Alert severity="info" sx={{ bgcolor: tradingColors.backgroundSecondary }}>
          No wealth plan available. Please ensure user data is seeded.
        </Alert>
      </Box>
    )
  }

  const plan = wealthPlan.plan || {}
  const summary = wealthPlan.financial_summary || {}

  // Show error if plan has error
  if (plan.error || plan.model === "error") {
    return (
      <Box>
        <Typography variant="h4" sx={{ fontWeight: 700, mb: 4, color: tradingColors.textPrimary }}>
          Wealth Planning
        </Typography>
        <Alert severity="error" sx={{ bgcolor: tradingColors.backgroundSecondary, mb: 3 }}>
          <Typography variant="h6" sx={{ mb: 1, color: tradingColors.textPrimary }}>
            Unable to Generate Wealth Plan
          </Typography>
          <Typography variant="body2" sx={{ color: tradingColors.textSecondary, mb: 2 }}>
            {plan.assessment?.summary || plan.error || "An error occurred while generating the wealth plan."}
          </Typography>
          <Typography variant="body2" sx={{ color: tradingColors.textSecondary }}>
            Please ensure OPENAI_API_KEY is set in your backend environment variables and restart the server.
          </Typography>
        </Alert>
        {plan.assessment?.areas_for_improvement && plan.assessment.areas_for_improvement.length > 0 && (
          <Card className="glass-card">
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2, color: tradingColors.textPrimary }}>
                Troubleshooting Steps:
              </Typography>
              <List>
                {plan.assessment.areas_for_improvement.map((item: string, idx: number) => (
                  <ListItem key={idx}>
                    <ListItemText primary={item} sx={{ color: tradingColors.textSecondary }} />
                  </ListItem>
                ))}
              </List>
            </CardContent>
          </Card>
        )}
      </Box>
    )
  }

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
        <Typography variant="h4" sx={{ fontWeight: 700, color: tradingColors.textPrimary }}>
          AI Wealth Planning
        </Typography>
        <Button
          variant="outlined"
          onClick={() => refetch()}
          sx={{ textTransform: 'none', borderColor: tradingColors.borderLight }}
        >
          Refresh Analysis
        </Button>
      </Box>

      {/* Financial Summary Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={3}>
          <Card className="metric-card card-entrance">
            <CardContent>
              <Typography variant="overline" sx={{ color: tradingColors.textMuted, fontSize: '11px' }}>
                Total Portfolio
              </Typography>
              <Typography variant="h5" className="financial-number" sx={{ fontSize: '24px', fontWeight: 700, color: tradingColors.textPrimary }}>
                {formatCurrency(summary.total_portfolio_value || 0)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card className="metric-card card-entrance card-stagger-2">
            <CardContent>
              <Typography variant="overline" sx={{ color: tradingColors.textMuted, fontSize: '11px' }}>
                Mutual Funds
              </Typography>
              <Typography variant="h5" className="financial-number" sx={{ fontSize: '24px', fontWeight: 700, color: tradingColors.textPrimary }}>
                {formatCurrency(summary.mutual_funds_value || 0)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card className="metric-card card-entrance card-stagger-3">
            <CardContent>
              <Typography variant="overline" sx={{ color: tradingColors.textMuted, fontSize: '11px' }}>
                Monthly Expenses
              </Typography>
              <Typography variant="h5" className="financial-number" sx={{ fontSize: '24px', fontWeight: 700, color: tradingColors.textPrimary }}>
                {formatCurrency(summary.monthly_expenses || 0)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card className="metric-card card-entrance card-stagger-4">
            <CardContent>
              <Typography variant="overline" sx={{ color: tradingColors.textMuted, fontSize: '11px' }}>
                Financial Health
              </Typography>
              <Typography variant="h5" className="financial-number" sx={{ fontSize: '24px', fontWeight: 700, color: tradingColors.accentSuccess }}>
                {plan.assessment?.financial_health_score || 0}/100
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Mutual Funds Section */}
      {mutualFunds && mutualFunds.mutual_funds && (
        <Card className="glass-card" sx={{ mb: 4 }}>
          <CardContent>
            <Typography variant="h6" sx={{ mb: 2, color: tradingColors.textPrimary }}>
              Mutual Fund Holdings
            </Typography>
            <Grid container spacing={2} sx={{ mb: 2 }}>
              <Grid item xs={12} md={4}>
                <Typography variant="body2" sx={{ color: tradingColors.textSecondary }}>
                  Total Investment
                </Typography>
                <Typography variant="h6" className="financial-number" sx={{ fontWeight: 700, color: tradingColors.textPrimary }}>
                  {formatCurrency(mutualFunds.summary.total_investment)}
                </Typography>
              </Grid>
              <Grid item xs={12} md={4}>
                <Typography variant="body2" sx={{ color: tradingColors.textSecondary }}>
                  Current Value
                </Typography>
                <Typography variant="h6" className="financial-number" sx={{ fontWeight: 700, color: tradingColors.textPrimary }}>
                  {formatCurrency(mutualFunds.summary.total_current_value)}
                </Typography>
              </Grid>
              <Grid item xs={12} md={4}>
                <Typography variant="body2" sx={{ color: tradingColors.textSecondary }}>
                  Total Gain/Loss
                </Typography>
                <Typography 
                  variant="h6" 
                  className="financial-number" 
                  sx={{ 
                    fontWeight: 700,
                    color: mutualFunds.summary.total_gain_loss >= 0 ? tradingColors.accentSuccess : tradingColors.accentError
                  }}
                >
                  {formatCurrency(mutualFunds.summary.total_gain_loss)} ({mutualFunds.summary.total_gain_loss_percent.toFixed(2)}%)
                </Typography>
              </Grid>
            </Grid>
            <Box sx={{ mt: 2 }}>
              {mutualFunds.mutual_funds.map((mf: any, idx: number) => (
                <Paper key={idx} sx={{ p: 2, mb: 1, bgcolor: tradingColors.backgroundSecondary }}>
                  <Box display="flex" justifyContent="space-between" alignItems="center">
                    <Box>
                      <Typography variant="body1" sx={{ fontWeight: 600, color: tradingColors.textPrimary }}>
                        {mf.name}
                      </Typography>
                      <Typography variant="caption" sx={{ color: tradingColors.textSecondary }}>
                        {mf.category} • {mf.units} units @ NAV ₹{mf.nav}
                      </Typography>
                    </Box>
                    <Box textAlign="right">
                      <Typography variant="body1" className="financial-number" sx={{ fontWeight: 700, color: tradingColors.textPrimary }}>
                        {formatCurrency(mf.current_value)}
                      </Typography>
                      <Chip
                        label={`${mf.gain_loss_percent >= 0 ? '+' : ''}${mf.gain_loss_percent.toFixed(2)}%`}
                        size="small"
                        className={`change-chip ${mf.gain_loss_percent >= 0 ? 'up' : 'down'}`}
                      />
                    </Box>
                  </Box>
                </Paper>
              ))}
            </Box>
          </CardContent>
        </Card>
      )}

      {/* Wealth Plan Sections */}
      <Box>
        {/* Assessment */}
        {plan.assessment && (
          <Accordion
            expanded={expandedSection === 'assessment'}
            onChange={handleSectionChange('assessment')}
            sx={{ mb: 2, bgcolor: tradingColors.backgroundCard, border: `1px solid ${tradingColors.borderDark}` }}
          >
            <AccordionSummary expandIcon={<ExpandMore sx={{ color: tradingColors.accentCyan }} />}>
              <Box display="flex" alignItems="center" gap={2}>
                <Assessment sx={{ color: tradingColors.accentCyan }} />
                <Typography variant="h6" sx={{ color: tradingColors.textPrimary }}>
                  Financial Health Assessment
                </Typography>
                <Chip
                  label={`Score: ${plan.assessment.financial_health_score || 0}/100`}
                  size="small"
                  sx={{ bgcolor: tradingColors.accentSuccess, color: '#fff' }}
                />
              </Box>
            </AccordionSummary>
            <AccordionDetails>
              <Typography variant="body1" sx={{ mb: 2, color: tradingColors.textPrimary }}>
                {plan.assessment.summary}
              </Typography>
              <Typography variant="subtitle2" sx={{ mb: 1, color: tradingColors.accentSuccess }}>
                Strengths:
              </Typography>
              <List dense>
                {plan.assessment.strengths?.map((strength: string, idx: number) => (
                  <ListItem key={idx}>
                    <CheckCircle sx={{ fontSize: 16, color: tradingColors.accentSuccess, mr: 1 }} />
                    <ListItemText primary={strength} sx={{ color: tradingColors.textSecondary }} />
                  </ListItem>
                ))}
              </List>
              <Typography variant="subtitle2" sx={{ mb: 1, mt: 2, color: tradingColors.accentError }}>
                Areas for Improvement:
              </Typography>
              <List dense>
                {plan.assessment.areas_for_improvement?.map((area: string, idx: number) => (
                  <ListItem key={idx}>
                    <Warning sx={{ fontSize: 16, color: tradingColors.accentError, mr: 1 }} />
                    <ListItemText primary={area} sx={{ color: tradingColors.textSecondary }} />
                  </ListItem>
                ))}
              </List>
            </AccordionDetails>
          </Accordion>
        )}

        {/* Risk Analysis */}
        {plan.risk_analysis && (
          <Accordion
            expanded={expandedSection === 'risk'}
            onChange={handleSectionChange('risk')}
            sx={{ mb: 2, bgcolor: tradingColors.backgroundCard, border: `1px solid ${tradingColors.borderDark}` }}
          >
            <AccordionSummary expandIcon={<ExpandMore sx={{ color: tradingColors.accentCyan }} />}>
              <Box display="flex" alignItems="center" gap={2}>
                <Warning sx={{ color: tradingColors.accentError }} />
                <Typography variant="h6" sx={{ color: tradingColors.textPrimary }}>
                  Risk Analysis
                </Typography>
              </Box>
            </AccordionSummary>
            <AccordionDetails>
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <Typography variant="body2" sx={{ color: tradingColors.textSecondary, mb: 0.5 }}>
                    Current Risk Level
                  </Typography>
                  <Chip
                    label={plan.risk_analysis.current_risk_level}
                    sx={{ bgcolor: tradingColors.accentError, color: '#fff' }}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="body2" sx={{ color: tradingColors.textSecondary, mb: 0.5 }}>
                    Recommended Risk Level
                  </Typography>
                  <Chip
                    label={plan.risk_analysis.recommended_risk_level}
                    sx={{ bgcolor: tradingColors.accentSuccess, color: '#fff' }}
                  />
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="subtitle2" sx={{ mb: 1, color: tradingColors.textPrimary }}>
                    Risk Factors:
                  </Typography>
                  <List dense>
                    {plan.risk_analysis.risk_factors?.map((factor: string, idx: number) => (
                      <ListItem key={idx}>
                        <Info sx={{ fontSize: 16, color: tradingColors.accentCyan, mr: 1 }} />
                        <ListItemText primary={factor} sx={{ color: tradingColors.textSecondary }} />
                      </ListItem>
                    ))}
                  </List>
                </Grid>
              </Grid>
            </AccordionDetails>
          </Accordion>
        )}

        {/* Recommendations */}
        {plan.recommendations && (
          <Accordion
            expanded={expandedSection === 'recommendations'}
            onChange={handleSectionChange('recommendations')}
            sx={{ mb: 2, bgcolor: tradingColors.backgroundCard, border: `1px solid ${tradingColors.borderDark}` }}
          >
            <AccordionSummary expandIcon={<ExpandMore sx={{ color: tradingColors.accentCyan }} />}>
              <Box display="flex" alignItems="center" gap={2}>
                <Lightbulb sx={{ color: tradingColors.accentCyan }} />
                <Typography variant="h6" sx={{ color: tradingColors.textPrimary }}>
                  Investment Recommendations
                </Typography>
              </Box>
            </AccordionSummary>
            <AccordionDetails>
              <Typography variant="subtitle2" sx={{ mb: 2, color: tradingColors.textPrimary }}>
                Recommended Asset Allocation:
              </Typography>
              <Grid container spacing={2} sx={{ mb: 3 }}>
                {plan.recommendations.asset_allocation && Object.entries(plan.recommendations.asset_allocation).map(([asset, percentage]) => (
                  <Grid item xs={6} md={3} key={asset}>
                    <Card sx={{ bgcolor: tradingColors.backgroundSecondary, p: 2 }}>
                      <Typography variant="caption" sx={{ color: tradingColors.textSecondary, textTransform: 'capitalize' }}>
                        {asset}
                      </Typography>
                      <Typography variant="h6" sx={{ fontWeight: 700, color: tradingColors.textPrimary }}>
                        {percentage}
                      </Typography>
                    </Card>
                  </Grid>
                ))}
              </Grid>
              <Typography variant="subtitle2" sx={{ mb: 1, color: tradingColors.textPrimary }}>
                Immediate Actions:
              </Typography>
              <List>
                {plan.recommendations.immediate_actions?.map((action: string, idx: number) => (
                  <ListItem key={idx}>
                    <CheckCircle sx={{ fontSize: 16, color: tradingColors.accentSuccess, mr: 1 }} />
                    <ListItemText primary={action} sx={{ color: tradingColors.textSecondary }} />
                  </ListItem>
                ))}
              </List>
            </AccordionDetails>
          </Accordion>
        )}

        {/* Tax Optimization */}
        {plan.tax_optimization && (
          <Accordion
            expanded={expandedSection === 'tax'}
            onChange={handleSectionChange('tax')}
            sx={{ mb: 2, bgcolor: tradingColors.backgroundCard, border: `1px solid ${tradingColors.borderDark}` }}
          >
            <AccordionSummary expandIcon={<ExpandMore sx={{ color: tradingColors.accentCyan }} />}>
              <Box display="flex" alignItems="center" gap={2}>
                <Calculate sx={{ color: tradingColors.accentCyan }} />
                <Typography variant="h6" sx={{ color: tradingColors.textPrimary }}>
                  Tax Optimization
                </Typography>
                {plan.tax_optimization.estimated_tax_savings && (
                  <Chip
                    label={`Save ${plan.tax_optimization.estimated_tax_savings}`}
                    size="small"
                    sx={{ bgcolor: tradingColors.accentSuccess, color: '#fff' }}
                  />
                )}
              </Box>
            </AccordionSummary>
            <AccordionDetails>
              <List>
                {plan.tax_optimization.suggestions?.map((suggestion: string, idx: number) => (
                  <ListItem key={idx}>
                    <Lightbulb sx={{ fontSize: 16, color: tradingColors.accentCyan, mr: 1 }} />
                    <ListItemText primary={suggestion} sx={{ color: tradingColors.textSecondary }} />
                  </ListItem>
                ))}
              </List>
            </AccordionDetails>
          </Accordion>
        )}

        {/* Retirement Planning */}
        {plan.retirement_planning && (
          <Accordion
            expanded={expandedSection === 'retirement'}
            onChange={handleSectionChange('retirement')}
            sx={{ mb: 2, bgcolor: tradingColors.backgroundCard, border: `1px solid ${tradingColors.borderDark}` }}
          >
            <AccordionSummary expandIcon={<ExpandMore sx={{ color: tradingColors.accentCyan }} />}>
              <Box display="flex" alignItems="center" gap={2}>
                <Savings sx={{ color: tradingColors.accentCyan }} />
                <Typography variant="h6" sx={{ color: tradingColors.textPrimary }}>
                  Retirement Planning
                </Typography>
              </Box>
            </AccordionSummary>
            <AccordionDetails>
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <Typography variant="body2" sx={{ color: tradingColors.textSecondary }}>
                    Current Corpus
                  </Typography>
                  <Typography variant="h6" className="financial-number" sx={{ fontWeight: 700, color: tradingColors.textPrimary }}>
                    {plan.retirement_planning.current_corpus || 'N/A'}
                  </Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="body2" sx={{ color: tradingColors.textSecondary }}>
                    Target Corpus
                  </Typography>
                  <Typography variant="h6" className="financial-number" sx={{ fontWeight: 700, color: tradingColors.textPrimary }}>
                    {plan.retirement_planning.target_corpus || 'N/A'}
                  </Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="body2" sx={{ color: tradingColors.textSecondary }}>
                    Monthly SIP Required
                  </Typography>
                  <Typography variant="h6" className="financial-number" sx={{ fontWeight: 700, color: tradingColors.accentCyan }}>
                    {plan.retirement_planning.monthly_sip_required || 'N/A'}
                  </Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="body2" sx={{ color: tradingColors.textSecondary }}>
                    Time Horizon
                  </Typography>
                  <Typography variant="h6" sx={{ fontWeight: 700, color: tradingColors.textPrimary }}>
                    {plan.retirement_planning.time_horizon || 'N/A'}
                  </Typography>
                </Grid>
              </Grid>
            </AccordionDetails>
          </Accordion>
        )}

        {/* Action Items */}
        {plan.action_items && (
          <Accordion
            expanded={expandedSection === 'actions'}
            onChange={handleSectionChange('actions')}
            sx={{ mb: 2, bgcolor: tradingColors.backgroundCard, border: `1px solid ${tradingColors.borderDark}` }}
          >
            <AccordionSummary expandIcon={<ExpandMore sx={{ color: tradingColors.accentCyan }} />}>
              <Box display="flex" alignItems="center" gap={2}>
                <CheckCircle sx={{ color: tradingColors.accentSuccess }} />
                <Typography variant="h6" sx={{ color: tradingColors.textPrimary }}>
                  Action Items
                </Typography>
                <Chip
                  label={`${plan.action_items.length} items`}
                  size="small"
                  sx={{ bgcolor: tradingColors.backgroundSecondary }}
                />
              </Box>
            </AccordionSummary>
            <AccordionDetails>
              <List>
                {plan.action_items.map((item: any, idx: number) => (
                  <Box key={idx}>
                    <ListItem>
                      <Box sx={{ width: '100%' }}>
                        <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                          <Typography variant="body1" sx={{ fontWeight: 600, color: tradingColors.textPrimary }}>
                            {item.action}
                          </Typography>
                          <Chip
                            label={item.priority}
                            size="small"
                            sx={{
                              bgcolor: item.priority === 'High' ? tradingColors.accentError : tradingColors.backgroundSecondary,
                              color: tradingColors.textPrimary,
                            }}
                          />
                        </Box>
                        <Typography variant="body2" sx={{ color: tradingColors.textSecondary }}>
                          Amount: {item.amount} • Timeline: {item.timeline}
                        </Typography>
                      </Box>
                    </ListItem>
                    {idx < plan.action_items.length - 1 && <Divider />}
                  </Box>
                ))}
              </List>
            </AccordionDetails>
          </Accordion>
        )}
      </Box>

      {/* Model Info - Only show if using OpenAI */}
      {plan.model && plan.model !== 'rule-based' && (
        <Alert severity="info" sx={{ mt: 3, bgcolor: tradingColors.backgroundSecondary }}>
          <Typography variant="caption" sx={{ color: tradingColors.textSecondary }}>
            Analysis generated by: {plan.model} • {plan.generated_at ? new Date(plan.generated_at).toLocaleString() : 'Just now'}
          </Typography>
        </Alert>
      )}

      {/* Additional AI Insights */}
      <AIInsights section="wealth_planning" userId={USER_ID} autoRefresh={false} />
    </Box>
  )
}

