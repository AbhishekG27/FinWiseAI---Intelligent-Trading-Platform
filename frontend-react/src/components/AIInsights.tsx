import { useState } from 'react'
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  CircularProgress,
  Chip,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Collapse,
  Alert,
} from '@mui/material'
import {
  Insights,
  Lightbulb,
  TrendingUp,
  Warning,
  ExpandMore,
  ExpandLess,
  Refresh,
} from '@mui/icons-material'
import { useQuery } from '@tanstack/react-query'
import axios from 'axios'
import { API_BASE } from '../config/api'
import { tradingColors } from '../theme/tradingViewTheme'
interface AIInsightsProps {
  section: 'dashboard' | 'portfolio' | 'expenses' | 'stock_basket' | 'analytics' | 'wealth_planning'
  userId: number
  autoRefresh?: boolean
  compact?: boolean
}

export default function AIInsights({ section, userId, autoRefresh = false, compact = false }: AIInsightsProps) {
  const [expanded, setExpanded] = useState(!compact)

  // Query for AI-generated insights
  const { data: insightsData, isLoading, refetch, isFetching, error } = useQuery({
    queryKey: ['aiInsights', section, userId],
    queryFn: async () => {
      try {
        const response = await axios.post(`${API_BASE}/ai-insights/generate`, {
          section,
          user_id: userId,
        })
        return response.data
      } catch (err: any) {
        // Return error data instead of throwing
        return {
          insights: {
            summary: err.response?.data?.detail || "Failed to generate AI insights. Please check if OPENAI_API_KEY is configured.",
            key_points: ["OpenAI API key may not be configured"],
            recommendations: ["Set OPENAI_API_KEY environment variable", "Restart the backend server"],
            risk_alerts: [],
            generated_at: new Date().toISOString(),
            model: "error",
            error: err.message
          }
        }
      }
    },
    enabled: true, // Always fetch AI insights
    refetchInterval: autoRefresh ? 60000 : false,
    refetchOnMount: true, // Auto-fetch on mount
    retry: false,
  })

  const insights = insightsData?.insights

  // Handle loading state
  if (isLoading) {
    return (
      <Card className="holographic-border glass-card">
        <CardContent sx={{ textAlign: 'center', py: 4 }}>
          <CircularProgress size={32} />
          <Typography variant="body2" sx={{ mt: 2, color: tradingColors.textSecondary }}>
            Generating AI insights...
          </Typography>
        </CardContent>
      </Card>
    )
  }

  if (!insights) {
    return null
  }

  // Function to handle refresh
  const handleRefresh = () => {
    refetch()
  }

  // Show error message if insights have error
  if (insights.model === "error" || insights.error) {
    return (
      <Card className="glass-card" sx={{ mb: 3, border: `1px solid ${tradingColors.accentError}` }}>
        <CardContent>
          <Alert severity="warning" sx={{ bgcolor: `${tradingColors.accentError}20`, mb: 2 }}>
            <Typography variant="body2" sx={{ color: tradingColors.textPrimary }}>
              {insights.summary || "Unable to generate AI insights. Please ensure OPENAI_API_KEY is configured."}
            </Typography>
          </Alert>
          {insights.recommendations && insights.recommendations.length > 0 && (
            <Box>
              <Typography variant="caption" sx={{ color: tradingColors.textSecondary }}>
                Troubleshooting: {insights.recommendations.join(", ")}
              </Typography>
            </Box>
          )}
        </CardContent>
      </Card>
    )
  }

  return (
    <Card 
      className="holographic-border glass-card"
      sx={{
        mb: 3,
        border: `1px solid ${tradingColors.borderLight}`,
        background: `linear-gradient(135deg, ${tradingColors.backgroundCard} 0%, ${tradingColors.backgroundSecondary} 100%)`,
      }}
    >
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
          <Box display="flex" alignItems="center" gap={1}>
            <Insights sx={{ color: tradingColors.accentCyan, animation: 'pulse 2s infinite' }} />
            <Typography variant="h6" sx={{ fontWeight: 600, color: tradingColors.textPrimary }}>
              AI Insights
            </Typography>
            {isFetching && (
              <CircularProgress size={16} sx={{ ml: 1 }} />
            )}
          </Box>
          <Box display="flex" gap={1}>
            {!compact && (
              <Button
                size="small"
                onClick={() => setExpanded(!expanded)}
                sx={{ color: tradingColors.textSecondary, minWidth: 'auto', p: 0.5 }}
              >
                {expanded ? <ExpandLess /> : <ExpandMore />}
              </Button>
            )}
            <Button
              size="small"
              startIcon={<Refresh />}
              onClick={handleRefresh}
              disabled={isFetching || isLoading}
              sx={{ 
                color: tradingColors.accentCyan,
                textTransform: 'none',
                '&:hover': {
                  bgcolor: `${tradingColors.accentCyan}20`,
                },
              }}
            >
              Refresh AI Insights
            </Button>
          </Box>
        </Box>

        <Collapse in={expanded || compact}>
          {/* Summary */}
          <Typography 
            variant="body1" 
            sx={{ 
              color: tradingColors.textPrimary, 
              mb: 2,
              lineHeight: 1.6,
            }}
          >
            {insights.summary}
          </Typography>

          {/* Key Points */}
          {insights.key_points && insights.key_points.length > 0 && (
            <Box mb={2}>
              <Typography variant="subtitle2" sx={{ mb: 1, color: tradingColors.accentCyan, fontWeight: 600 }}>
                Key Points:
              </Typography>
              <List dense>
                {insights.key_points.map((point: string, idx: number) => (
                  <ListItem key={idx} sx={{ py: 0.5 }}>
                    <ListItemIcon sx={{ minWidth: 32 }}>
                      <Lightbulb sx={{ fontSize: 16, color: tradingColors.accentCyan }} />
                    </ListItemIcon>
                    <ListItemText 
                      primary={point}
                      primaryTypographyProps={{
                        variant: 'body2',
                        sx: { color: tradingColors.textSecondary }
                      }}
                    />
                  </ListItem>
                ))}
              </List>
            </Box>
          )}

          {/* Recommendations */}
          {insights.recommendations && insights.recommendations.length > 0 && (
            <Box mb={2}>
              <Typography variant="subtitle2" sx={{ mb: 1, color: tradingColors.accentSuccess, fontWeight: 600 }}>
                Recommendations:
              </Typography>
              <List dense>
                {insights.recommendations.map((rec: string, idx: number) => (
                  <ListItem key={idx} sx={{ py: 0.5 }}>
                    <ListItemIcon sx={{ minWidth: 32 }}>
                      <TrendingUp sx={{ fontSize: 16, color: tradingColors.accentSuccess }} />
                    </ListItemIcon>
                    <ListItemText 
                      primary={rec}
                      primaryTypographyProps={{
                        variant: 'body2',
                        sx: { color: tradingColors.textSecondary }
                      }}
                    />
                  </ListItem>
                ))}
              </List>
            </Box>
          )}

          {/* Risk Alerts */}
          {insights.risk_alerts && insights.risk_alerts.length > 0 && (
            <Box mb={2}>
              <Typography variant="subtitle2" sx={{ mb: 1, color: tradingColors.accentError, fontWeight: 600 }}>
                Risk Alerts:
              </Typography>
              {insights.risk_alerts.map((alert: string, idx: number) => (
                <Alert 
                  key={idx}
                  severity="warning"
                  icon={<Warning />}
                  sx={{ 
                    mb: 1,
                    bgcolor: `${tradingColors.accentError}20`,
                    border: `1px solid ${tradingColors.accentError}40`,
                    color: tradingColors.textPrimary,
                  }}
                >
                  {alert}
                </Alert>
              ))}
            </Box>
          )}

          {/* Model Info */}
          {insights.model && (
            <Box mt={2} pt={2} borderTop={`1px solid ${tradingColors.borderDark}`}>
              <Typography variant="caption" sx={{ color: tradingColors.textMuted }}>
                Generated by {insights.model} • {insights.generated_at ? new Date(insights.generated_at).toLocaleString() : 'Just now'}
              </Typography>
            </Box>
          )}
        </Collapse>
      </CardContent>
    </Card>
  )
}

