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
  LinearProgress,
  Breadcrumbs,
  Link,
  Avatar,
  AvatarGroup,
  IconButton,
  Menu,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material'
import { 
  Add, 
  FlightTakeoff, 
  People, 
  Home,
  MoreVert,
  Edit,
  Delete,
  Share,
  Download,
  CalendarToday,
  LocationOn,
  AttachMoney,
} from '@mui/icons-material'
import { useQuery } from '@tanstack/react-query'
import axios from 'axios'
import { API_BASE } from '../config/api'
import { tradingColors } from '../theme/tradingViewTheme'

const USER_ID = 1

export default function TripMode() {
  const [filter, setFilter] = useState<'all' | 'active' | 'planned' | 'completed'>('all')
  const [sortBy, setSortBy] = useState<'date' | 'budget' | 'status'>('date')
  const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null)
  const [selectedTrip, setSelectedTrip] = useState<any>(null)
  const [openDetail, setOpenDetail] = useState(false)

  const { data: trips, isLoading } = useQuery({
    queryKey: ['trips', USER_ID],
    queryFn: async () => {
      try {
        const response = await axios.get(`${API_BASE}/trips/user/${USER_ID}`)
        return response.data.trips || []
      } catch (error) {
        return []
      }
    },
  })

  const formatCurrency = (value: number) => {
    return `₹${value.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`
  }

  const filteredTrips = trips?.filter((trip: any) => {
    if (filter === 'all') return true
    return trip.status === filter
  }) || []

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return tradingColors.accentSuccess
      case 'planned':
        return tradingColors.accentInfo
      case 'completed':
        return tradingColors.textMuted
      default:
        return tradingColors.textSecondary
    }
  }

  const getBudgetColor = (percentage: number) => {
    if (percentage <= 75) return tradingColors.accentSuccess
    if (percentage <= 90) return tradingColors.accentWarning
    return tradingColors.accentError
  }

  return (
    <Box>
      {/* Breadcrumb */}
      <Breadcrumbs sx={{ mb: 2, color: tradingColors.textSecondary }}>
        <Link href="#" sx={{ color: tradingColors.textSecondary, textDecoration: 'none' }}>
          <Home sx={{ fontSize: 16, mr: 0.5, verticalAlign: 'middle' }} />
          Dashboard
        </Link>
        <Typography sx={{ color: tradingColors.textPrimary }}>Trip Planning & Budget Management</Typography>
      </Breadcrumbs>

      {/* Page Header */}
      <Card 
        className="glass-card"
        sx={{ 
          mb: 4, 
          p: 3,
          background: `linear-gradient(135deg, rgba(139, 92, 246, 0.1) 0%, rgba(6, 182, 212, 0.1) 100%)`,
        }}
      >
        <Box display="flex" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={2}>
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 700, color: tradingColors.textPrimary, mb: 0.5 }}>
              Trip Planning & Budget Management
            </Typography>
            <Typography variant="body2" sx={{ color: tradingColors.textSecondary }}>
              Track your travel expenses and stay within budget
            </Typography>
          </Box>
          <Button
            variant="contained"
            startIcon={<Add />}
            className="gradient-btn"
            sx={{ textTransform: 'none' }}
          >
            Create Trip
          </Button>
        </Box>

        {/* Filter Chips */}
        <Box display="flex" gap={1} mt={3} flexWrap="wrap">
          {(['all', 'active', 'planned', 'completed'] as const).map((f) => (
            <Chip
              key={f}
              label={f.charAt(0).toUpperCase() + f.slice(1)}
              onClick={() => setFilter(f)}
              sx={{
                bgcolor: filter === f ? tradingColors.accentPurple + '30' : tradingColors.backgroundSecondary,
                color: filter === f ? tradingColors.accentPurple : tradingColors.textPrimary,
                border: `1px solid ${filter === f ? tradingColors.accentPurple : tradingColors.borderDark}`,
                cursor: 'pointer',
                textTransform: 'capitalize',
                '&:hover': {
                  bgcolor: tradingColors.accentPurple + '20',
                },
              }}
            />
          ))}
        </Box>
      </Card>

      {isLoading ? (
        <Box display="flex" justifyContent="center" p={4}>
          <CircularProgress />
        </Box>
      ) : filteredTrips && filteredTrips.length > 0 ? (
        <Grid container spacing={3}>
          {filteredTrips.map((trip: any) => {
            const budgetUsed = (trip.current_spending / trip.budget) * 100
            const budgetColor = getBudgetColor(budgetUsed)
            const startDate = new Date(trip.start_date)
            const endDate = new Date(trip.end_date)
            const duration = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24))

            return (
              <Grid item xs={12} md={6} lg={4} key={trip.id}>
                <Card 
                  className="glass-card card-3d"
                  sx={{
                    height: '100%',
                    cursor: 'pointer',
                    transition: 'all 0.3s',
                    '&:hover': {
                      transform: 'translateY(-8px) scale(1.02)',
                      boxShadow: `0 12px 40px ${tradingColors.accentCyan}30`,
                    },
                  }}
                  onClick={() => {
                    setSelectedTrip(trip)
                    setOpenDetail(true)
                  }}
                >
                  <CardContent>
                    {/* Destination Image Placeholder */}
                    <Box
                      sx={{
                        height: 120,
                        borderRadius: 2,
                        mb: 2,
                        background: `linear-gradient(135deg, ${tradingColors.accentPurple} 0%, ${tradingColors.accentCyan} 100%)`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        position: 'relative',
                        overflow: 'hidden',
                      }}
                    >
                      <FlightTakeoff sx={{ fontSize: 48, color: 'white', opacity: 0.8 }} />
                      <Box
                        sx={{
                          position: 'absolute',
                          top: 8,
                          right: 8,
                        }}
                      >
                        <Chip
                          label={trip.status}
                          size="small"
                          sx={{
                            bgcolor: getStatusColor(trip.status) + '40',
                            color: getStatusColor(trip.status),
                            border: `1px solid ${getStatusColor(trip.status)}`,
                            textTransform: 'capitalize',
                          }}
                        />
                      </Box>
                    </Box>

                    {/* Trip Information */}
                    <Box mb={2}>
                      <Typography variant="h6" sx={{ fontWeight: 600, mb: 0.5, color: tradingColors.textPrimary }}>
                        {trip.name}
                      </Typography>
                      <Box display="flex" alignItems="center" gap={0.5} mb={1}>
                        <LocationOn sx={{ fontSize: 16, color: tradingColors.textSecondary }} />
                        <Typography variant="body2" sx={{ color: tradingColors.textSecondary }}>
                          {trip.destination}
                        </Typography>
                      </Box>
                      <Box display="flex" alignItems="center" gap={0.5} mb={1}>
                        <CalendarToday sx={{ fontSize: 16, color: tradingColors.textSecondary }} />
                        <Typography variant="caption" sx={{ color: tradingColors.textSecondary }}>
                          {startDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} - {endDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} · {duration} days
                        </Typography>
                      </Box>
                    </Box>

                    {/* Participants */}
                    <Box display="flex" alignItems="center" gap={1} mb={2}>
                      <AvatarGroup max={3} sx={{ '& .MuiAvatar-root': { width: 28, height: 28, fontSize: '12px' } }}>
                        {trip.participants?.slice(0, 3).map((p: any, idx: number) => (
                          <Avatar key={idx} sx={{ bgcolor: tradingColors.accentPurple }}>
                            {p.name?.[0] || 'U'}
                          </Avatar>
                        ))}
                      </AvatarGroup>
                      <Typography variant="caption" sx={{ color: tradingColors.textSecondary }}>
                        {trip.participants?.length || 0} {trip.participants?.length === 1 ? 'participant' : 'participants'}
                      </Typography>
                    </Box>

                    {/* Budget Visualization */}
                    <Box mb={2}>
                      <Box display="flex" justifyContent="space-between" mb={1}>
                        <Typography variant="body2" sx={{ color: tradingColors.textSecondary }}>
                          Budget
                        </Typography>
                        <Typography variant="body2" className="financial-number" sx={{ fontWeight: 600, color: tradingColors.textPrimary }}>
                          {formatCurrency(trip.current_spending)} / {formatCurrency(trip.budget)}
                        </Typography>
                      </Box>
                      <LinearProgress
                        variant="determinate"
                        value={Math.min(budgetUsed, 100)}
                        sx={{
                          height: 10,
                          borderRadius: 5,
                          bgcolor: tradingColors.backgroundSecondary,
                          '& .MuiLinearProgress-bar': {
                            bgcolor: budgetColor,
                            borderRadius: 5,
                          },
                        }}
                      />
                      <Box display="flex" justifyContent="space-between" mt={0.5}>
                        <Typography variant="caption" sx={{ color: tradingColors.textMuted }}>
                          {budgetUsed.toFixed(1)}% spent
                        </Typography>
                        <Chip
                          label={budgetUsed <= 75 ? 'On Track' : budgetUsed <= 90 ? 'Warning' : 'Over Budget'}
                          size="small"
                          sx={{
                            bgcolor: budgetColor + '20',
                            color: budgetColor,
                            border: `1px solid ${budgetColor}40`,
                            height: 20,
                            fontSize: '10px',
                          }}
                        />
                      </Box>
                    </Box>

                    {/* Quick Actions */}
                    <Box display="flex" gap={1}>
                      <Button
                        size="small"
                        startIcon={<AttachMoney />}
                        onClick={(e) => {
                          e.stopPropagation()
                          // Handle add expense
                        }}
                        sx={{
                          flex: 1,
                          color: tradingColors.accentCyan,
                          border: `1px solid ${tradingColors.accentCyan}`,
                          '&:hover': {
                            bgcolor: tradingColors.accentCyan + '20',
                          },
                        }}
                      >
                        Add Expense
                      </Button>
                      <IconButton
                        size="small"
                        onClick={(e) => {
                          e.stopPropagation()
                          setMenuAnchor(e.currentTarget)
                        }}
                        sx={{ color: tradingColors.textSecondary }}
                      >
                        <MoreVert />
                      </IconButton>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            )
          })}
        </Grid>
      ) : (
        <Card className="glass-card">
          <CardContent sx={{ textAlign: 'center', py: 8 }}>
            <FlightTakeoff sx={{ fontSize: 80, color: tradingColors.textMuted, mb: 2, opacity: 0.5 }} />
            <Typography variant="h5" sx={{ mb: 1, color: tradingColors.textPrimary, fontWeight: 600 }}>
              No trips planned yet!
            </Typography>
            <Typography variant="body2" sx={{ color: tradingColors.textSecondary, mb: 3 }}>
              Create your first trip to start tracking expenses and managing budgets
            </Typography>
            <Button
              variant="contained"
              startIcon={<Add />}
              className="gradient-btn"
              sx={{ textTransform: 'none' }}
            >
              Create your first trip
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Trip Detail Dialog */}
      <Dialog
        open={openDetail}
        onClose={() => setOpenDetail(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            bgcolor: tradingColors.backgroundCard,
            border: `1px solid ${tradingColors.borderDark}`,
            borderRadius: 3,
          },
        }}
      >
        {selectedTrip && (
          <>
            <DialogTitle sx={{ bgcolor: tradingColors.backgroundSecondary, borderBottom: `1px solid ${tradingColors.borderDark}` }}>
              <Typography variant="h6" sx={{ fontWeight: 600, color: tradingColors.textPrimary }}>
                {selectedTrip.name}
              </Typography>
              <Typography variant="body2" sx={{ color: tradingColors.textSecondary }}>
                {selectedTrip.destination}
              </Typography>
            </DialogTitle>
            <DialogContent sx={{ pt: 3 }}>
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" sx={{ color: tradingColors.textMuted, mb: 1 }}>
                    Budget Overview
                  </Typography>
                  <Typography variant="h5" className="financial-number" sx={{ fontWeight: 700, color: tradingColors.textPrimary, mb: 2 }}>
                    {formatCurrency(selectedTrip.current_spending)} / {formatCurrency(selectedTrip.budget)}
                  </Typography>
                  <LinearProgress
                    variant="determinate"
                    value={Math.min((selectedTrip.current_spending / selectedTrip.budget) * 100, 100)}
                    sx={{
                      height: 10,
                      borderRadius: 5,
                      bgcolor: tradingColors.backgroundSecondary,
                      '& .MuiLinearProgress-bar': {
                        bgcolor: getBudgetColor((selectedTrip.current_spending / selectedTrip.budget) * 100),
                      },
                    }}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" sx={{ color: tradingColors.textMuted, mb: 1 }}>
                    Participants
                  </Typography>
                  <AvatarGroup max={5}>
                    {selectedTrip.participants?.map((p: any, idx: number) => (
                      <Avatar key={idx} sx={{ bgcolor: tradingColors.accentPurple }}>
                        {p.name?.[0] || 'U'}
                      </Avatar>
                    ))}
                  </AvatarGroup>
                </Grid>
              </Grid>
            </DialogContent>
            <DialogActions sx={{ p: 2, bgcolor: tradingColors.backgroundSecondary }}>
              <Button onClick={() => setOpenDetail(false)} sx={{ color: tradingColors.textSecondary }}>
                Close
              </Button>
              <Button variant="contained" className="gradient-btn">
                View Full Details
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      {/* Context Menu */}
      <Menu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={() => setMenuAnchor(null)}
        sx={{
          '& .MuiPaper-root': {
            bgcolor: tradingColors.backgroundCard,
            border: `1px solid ${tradingColors.borderDark}`,
          },
        }}
      >
        <MenuItem onClick={() => setMenuAnchor(null)}>
          <Edit sx={{ mr: 1, fontSize: 18 }} /> Edit Trip
        </MenuItem>
        <MenuItem onClick={() => setMenuAnchor(null)}>
          <Share sx={{ mr: 1, fontSize: 18 }} /> Share with Participants
        </MenuItem>
        <MenuItem onClick={() => setMenuAnchor(null)}>
          <Download sx={{ mr: 1, fontSize: 18 }} /> Download Report
        </MenuItem>
        <MenuItem onClick={() => setMenuAnchor(null)} sx={{ color: tradingColors.accentError }}>
          <Delete sx={{ mr: 1, fontSize: 18 }} /> Delete
        </MenuItem>
      </Menu>
    </Box>
  )
}
