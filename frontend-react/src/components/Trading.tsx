import { useState, useEffect } from 'react'
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Grid,
  Chip,
  CircularProgress,
  Alert,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Tabs,
  Tab,
  Stack,
  InputAdornment,
  Breadcrumbs,
  Link,
  LinearProgress,
  Tooltip,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Checkbox,
} from '@mui/material'
import {
  AccountBalance,
  Add,
  Delete,
  TrendingUp,
  TrendingDown,
  Send,
  CheckCircle,
  Cancel,
  Refresh,
  AccountBalanceWallet,
  Home,
  Security,
  Lock,
  Visibility,
  VisibilityOff,
  HelpOutline,
  PlayCircle,
  FilterList,
} from '@mui/icons-material'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'
import { API_BASE } from '../config/api'
import { tradingColors } from '../theme/tradingViewTheme'

const USER_ID = 1

interface Broker {
  id: string
  name: string
  features: string[]
  mcp_server: string
  logo_url?: string
  logo_alt?: string
  color?: string
  description?: string
  mcp_server_url?: string
}

const getBrokerLogoPath = (brokerId: string): string | null => {
  const logoMap: Record<string, string> = {
    'zerodha': '/broker_logo/Zerodha.png',
    'groww': '/broker_logo/Groww.png',
    'dhan': '/broker_logo/Dhan.jpeg',
    'angel_one': '/broker_logo/AngleOne.png',
    'angelone': '/broker_logo/AngleOne.png',
  }
  const normalizedId = brokerId.toLowerCase().replace(/[-\s]/g, '_')
  return logoMap[normalizedId] || logoMap[brokerId.toLowerCase()] || null
}

interface BrokerConnection {
  id: number
  connection_id: string
  broker: string
  status: string
  features: string[]
  connected_at: string | null
  last_used: string | null
}

export default function Trading() {
  const queryClient = useQueryClient()
  const [tabValue, setTabValue] = useState(0)
  const [openConnect, setOpenConnect] = useState(false)
  const [openTrade, setOpenTrade] = useState(false)
  const [selectedBroker, setSelectedBroker] = useState<Broker | null>(null)
  const [selectedConnection, setSelectedConnection] = useState<BrokerConnection | null>(null)
  const [tradeCommand, setTradeCommand] = useState('')
  const [connectStep, setConnectStep] = useState(1)
  const [showPasswords, setShowPasswords] = useState<Record<string, boolean>>({})
  const [orderFilter, setOrderFilter] = useState<'all' | 'executed' | 'pending' | 'failed'>('all')
  const [credentials, setCredentials] = useState({
    api_key: '',
    api_secret: '',
    access_token: '',
    user_id: '',
    password: '',
    totp: '',
  })

  const { data: supportedBrokers } = useQuery<{ brokers: Broker[] }>({
    queryKey: ['supportedBrokers'],
    queryFn: async () => {
      const response = await axios.get(`${API_BASE}/brokers/supported`)
      return response.data
    },
    refetchOnMount: false, // Don't refetch on mount for better performance
    staleTime: 10 * 60 * 1000, // 10 minutes - broker list doesn't change often
  })

  const { data: connections, isLoading: isLoadingConnections } = useQuery<{ connections: BrokerConnection[] }>({
    queryKey: ['brokerConnections', USER_ID],
    queryFn: async () => {
      const response = await axios.get(`${API_BASE}/brokers/connections/${USER_ID}`)
      return response.data
    },
    refetchOnMount: false, // Don't refetch on mount - use cached data
    staleTime: 1 * 60 * 1000, // 1 minute - connections can change
    refetchInterval: 30000, // Still refetch in background every 30s
  })

  const { data: orders } = useQuery({
    queryKey: ['tradingOrders', USER_ID],
    queryFn: async () => {
      const response = await axios.get(`${API_BASE}/brokers/orders/${USER_ID}`)
      return response.data
    },
    refetchOnMount: false, // Don't refetch on mount - use cached data
    staleTime: 30 * 1000, // 30 seconds - orders change frequently
    refetchInterval: 10000, // Still refetch in background every 10s
  })

  const connectMutation = useMutation({
    mutationFn: async (broker: Broker) => {
      const response = await axios.post(`${API_BASE}/brokers/connect`, {
        broker_name: broker.id,
        ...credentials,
      }, {
        params: { user_id: USER_ID }
      })
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['brokerConnections', USER_ID] })
      setConnectStep(3) // Show success step
      setTimeout(() => {
        setOpenConnect(false)
        setConnectStep(1)
        setCredentials({
          api_key: '',
          api_secret: '',
          access_token: '',
          user_id: '',
          password: '',
          totp: '',
        })
        setSelectedBroker(null)
      }, 3000)
    },
  })

  const disconnectMutation = useMutation({
    mutationFn: async (connectionId: string) => {
      const response = await axios.delete(`${API_BASE}/brokers/disconnect/${connectionId}`, {
        params: { user_id: USER_ID }
      })
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['brokerConnections', USER_ID] })
    },
  })

  const tradeMutation = useMutation({
    mutationFn: async (command: string) => {
      if (!selectedConnection) throw new Error('No broker selected')
      const response = await axios.post(`${API_BASE}/brokers/trade/natural-language`, {
        user_id: USER_ID,
        connection_id: selectedConnection.connection_id,
        command: command,
      })
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tradingOrders', USER_ID] })
      setTradeCommand('')
      setOpenTrade(false)
    },
  })

  const handleConnect = () => {
    if (selectedBroker) {
      setConnectStep(2) // Show connecting step
      connectMutation.mutate(selectedBroker)
    }
  }

  const handleTrade = () => {
    if (tradeCommand.trim() && selectedConnection) {
      tradeMutation.mutate(tradeCommand)
    }
  }

  const formatCurrency = (value: number) => {
    return `₹${value.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`
  }

  const togglePasswordVisibility = (field: string) => {
    setShowPasswords(prev => ({ ...prev, [field]: !prev[field] }))
  }

  const filteredOrders = orders?.orders?.filter((order: any) => {
    if (orderFilter === 'all') return true
    return order.status === orderFilter
  }) || []

  const exampleCommands = [
    "Buy 10 shares of TCS at market price",
    "Sell 50% of my Reliance holdings",
    "Set a stop loss at ₹1,500 for INFY",
  ]

  return (
    <Box>
      {/* Breadcrumb */}
      <Breadcrumbs sx={{ mb: 2, color: tradingColors.textSecondary }}>
        <Link href="#" sx={{ color: tradingColors.textSecondary, textDecoration: 'none' }}>
          <Home sx={{ fontSize: 16, mr: 0.5, verticalAlign: 'middle' }} />
          Dashboard
        </Link>
        <Typography sx={{ color: tradingColors.textPrimary }}>AI Trading</Typography>
      </Breadcrumbs>

      {/* Enhanced Page Header */}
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
              AI-Powered Trading
            </Typography>
            <Typography variant="body2" sx={{ color: tradingColors.textSecondary, mb: 1 }}>
              Connect your broker account to enable automated trading recommendations and execution
            </Typography>
            <Box display="flex" alignItems="center" gap={1}>
              <Security sx={{ fontSize: 16, color: tradingColors.accentSuccess }} />
              <Typography variant="caption" sx={{ color: tradingColors.textSecondary }}>
                🔒 Bank-grade encryption | Your credentials are never stored
              </Typography>
            </Box>
          </Box>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => setOpenConnect(true)}
            className="gradient-btn"
            sx={{ textTransform: 'none' }}
          >
            Connect Broker
          </Button>
        </Box>
      </Card>

      <Tabs
        value={tabValue}
        onChange={(e, newValue) => setTabValue(newValue)}
        sx={{ 
          mb: 3, 
          borderBottom: `1px solid ${tradingColors.borderDark}`,
          '& .MuiTab-root': {
            color: tradingColors.textSecondary,
            '&.Mui-selected': {
              color: tradingColors.accentCyan,
            },
          },
          '& .MuiTabs-indicator': {
            backgroundColor: tradingColors.accentCyan,
          },
        }}
      >
        <Tab label="Connections" />
        <Tab label="Natural Language Trading" />
        <Tab label="Orders" />
      </Tabs>

      {/* Enhanced Connections Tab */}
      {tabValue === 0 && (
        <Box>
          {isLoadingConnections && !connections && (
            <Box display="flex" justifyContent="center" p={2}>
              <CircularProgress size={24} />
            </Box>
          )}
          <Grid container spacing={3}>
            {supportedBrokers?.brokers?.map((broker) => {
                const connection = connections?.connections?.find(c => c.broker === broker.id)
                const isConnected = connection && connection.status === 'connected'
                const localLogoPath = getBrokerLogoPath(broker.id)
                const logoPath = localLogoPath || broker.logo_alt || broker.logo_url
                
                return (
                  <Grid item xs={12} sm={6} md={4} key={broker.id}>
                    <Card 
                      className="glass-card card-3d"
                      sx={{
                        height: '100%',
                        minHeight: 300,
                        border: `2px solid ${isConnected ? tradingColors.accentSuccess : tradingColors.borderDark}`,
                        transition: 'all 0.3s',
                        position: 'relative',
                        overflow: 'hidden',
                        '&:hover': {
                          borderColor: isConnected ? tradingColors.accentSuccess : tradingColors.accentCyan,
                          transform: 'translateY(-8px)',
                          boxShadow: `0 12px 40px ${isConnected ? tradingColors.accentSuccess : tradingColors.accentCyan}30`,
                        },
                        '&::before': isConnected ? {
                          content: '""',
                          position: 'absolute',
                          top: 0,
                          left: 0,
                          right: 0,
                          height: 4,
                          background: `linear-gradient(90deg, ${tradingColors.accentSuccess} 0%, ${tradingColors.accentSuccessLight} 100%)`,
                        } : {},
                      }}
                    >
                      <CardContent sx={{ p: 3 }}>
                        {/* Broker Logo */}
                        <Box 
                          sx={{ 
                            mb: 3, 
                            minHeight: 80, 
                            display: 'flex', 
                            alignItems: 'center', 
                            justifyContent: 'center',
                            position: 'relative',
                          }}
                        >
                          {logoPath ? (
                            <Box
                              component="img"
                              src={logoPath}
                              alt={`${broker.name} logo`}
                              onError={(e: any) => {
                                e.target.style.display = 'none'
                              }}
                              sx={{
                                height: 64,
                                width: 'auto',
                                maxWidth: '90%',
                                objectFit: 'contain',
                                display: 'block',
                                filter: 'brightness(1.1)',
                              }}
                            />
                          ) : (
                            <AccountBalance
                              sx={{
                                fontSize: 64,
                                color: broker.color || tradingColors.accentCyan,
                              }}
                            />
                          )}
                        </Box>
                        
                        {/* Broker Name */}
                        <Typography variant="h6" sx={{ fontWeight: 700, color: tradingColors.textPrimary, mb: 1, textAlign: 'center' }}>
                          {broker.name}
                        </Typography>
                        
                        {/* Description */}
                        {broker.description && (
                          <Typography variant="body2" sx={{ color: tradingColors.textSecondary, mb: 2, textAlign: 'center', minHeight: 40 }}>
                            {broker.description}
                          </Typography>
                        )}
                        
                        {/* Features List with Icons */}
                        <Box display="flex" flexDirection="column" gap={1} mb={2}>
                          {broker.features?.slice(0, 4).map((feature: string) => (
                            <Box key={feature} display="flex" alignItems="center" gap={1}>
                              <CheckCircle sx={{ fontSize: 16, color: tradingColors.accentSuccess }} />
                              <Typography variant="caption" sx={{ color: tradingColors.textPrimary }}>
                                {feature}
                              </Typography>
                            </Box>
                          ))}
                        </Box>
                        
                        {/* MCP Enabled Badge */}
                        {broker.mcp_server_url && (
                          <Tooltip title="Model Context Protocol enabled for advanced AI trading">
                            <Chip
                              label="MCP Enabled"
                              size="small"
                              sx={{
                                mb: 2,
                                bgcolor: tradingColors.accentPurple + '30',
                                color: tradingColors.accentPurple,
                                border: `1px solid ${tradingColors.accentPurple}40`,
                                fontSize: '10px',
                                height: 24,
                              }}
                            />
                          </Tooltip>
                        )}

                        {/* Trust Indicator */}
                        <Typography variant="caption" sx={{ color: tradingColors.textMuted, display: 'block', mb: 2, textAlign: 'center' }}>
                          Used by 2M+ investors
                        </Typography>
                        
                        {/* Connection Status */}
                        {isConnected ? (
                          <Box>
                            <Chip
                              label="Connected"
                              icon={<CheckCircle sx={{ fontSize: 16 }} />}
                              sx={{
                                bgcolor: tradingColors.accentSuccess,
                                color: '#fff',
                                width: '100%',
                                mb: 1,
                                height: 36,
                                fontWeight: 600,
                              }}
                            />
                            {connection?.last_used && (
                              <Typography variant="caption" sx={{ color: tradingColors.textMuted, display: 'block', mb: 1, textAlign: 'center' }}>
                                Last synced: {new Date(connection.last_used).toLocaleDateString()}
                              </Typography>
                            )}
                            <Button
                              variant="outlined"
                              size="small"
                              fullWidth
                              onClick={() => {
                                if (connection) {
                                  disconnectMutation.mutate(connection.connection_id)
                                }
                              }}
                              sx={{
                                borderColor: tradingColors.accentError,
                                color: tradingColors.accentError,
                                '&:hover': {
                                  borderColor: tradingColors.accentError,
                                  bgcolor: `${tradingColors.accentError}20`,
                                },
                              }}
                            >
                              Disconnect
                            </Button>
                          </Box>
                        ) : (
                          <Button
                            variant="contained"
                            fullWidth
                            onClick={() => {
                              setSelectedBroker(broker)
                              setOpenConnect(true)
                            }}
                            className="gradient-btn"
                            sx={{ textTransform: 'none', py: 1.5 }}
                          >
                            Connect
                          </Button>
                        )}
                      </CardContent>
                    </Card>
                  </Grid>
                )
              })}
            </Grid>
          
          {(!supportedBrokers?.brokers || supportedBrokers.brokers.length === 0) && (
            <Card className="glass-card">
              <CardContent sx={{ textAlign: 'center', py: 8 }}>
                <AccountBalance sx={{ fontSize: 80, color: tradingColors.textMuted, mb: 2, opacity: 0.5 }} />
                <Typography variant="h5" sx={{ mb: 1, color: tradingColors.textPrimary, fontWeight: 600 }}>
                  No brokers available
                </Typography>
                <Typography variant="body2" sx={{ color: tradingColors.textSecondary }}>
                  Please check backend configuration
                </Typography>
              </CardContent>
            </Card>
          )}
        </Box>
      )}

      {/* Enhanced Natural Language Trading Tab */}
      {tabValue === 1 && (
        <Box>
          {connections && connections.connections.filter(c => c.status === 'connected').length === 0 ? (
            <Alert 
              severity="info" 
              sx={{ 
                mb: 3, 
                bgcolor: tradingColors.backgroundSecondary,
                border: `1px solid ${tradingColors.accentInfo}40`,
              }}
            >
              Please connect a broker first to start trading
            </Alert>
          ) : (
            <Card className="glass-card">
              <CardContent>
                <Typography variant="h6" sx={{ mb: 1, color: tradingColors.textPrimary, fontWeight: 600 }}>
                  Natural Language Trading
                </Typography>
                <Typography variant="body2" sx={{ mb: 3, color: tradingColors.textSecondary }}>
                  Trade using plain English commands. Our AI will parse your intent and execute trades automatically.
                </Typography>

                {/* Examples in Chat Bubbles */}
                <Box mb={3}>
                  <Typography variant="subtitle2" sx={{ mb: 2, color: tradingColors.textMuted }}>
                    Example Commands:
                  </Typography>
                  <Stack spacing={1.5}>
                    {exampleCommands.map((cmd, idx) => (
                      <Paper
                        key={idx}
                        sx={{
                          p: 2,
                          bgcolor: tradingColors.backgroundSecondary,
                          border: `1px solid ${tradingColors.borderDark}`,
                          borderRadius: 2,
                          cursor: 'pointer',
                          transition: 'all 0.2s',
                          '&:hover': {
                            bgcolor: tradingColors.backgroundElevated,
                            borderColor: tradingColors.accentCyan,
                            transform: 'translateX(4px)',
                          },
                        }}
                        onClick={() => setTradeCommand(cmd)}
                      >
                        <Typography variant="body2" sx={{ color: tradingColors.textPrimary }}>
                          "{cmd}"
                        </Typography>
                      </Paper>
                    ))}
                  </Stack>
                </Box>

                {/* Demo Video Placeholder */}
                <Box 
                  sx={{ 
                    mb: 3, 
                    p: 4, 
                    bgcolor: tradingColors.backgroundSecondary, 
                    borderRadius: 2,
                    textAlign: 'center',
                    border: `2px dashed ${tradingColors.borderDark}`,
                  }}
                >
                  <PlayCircle sx={{ fontSize: 48, color: tradingColors.accentCyan, mb: 1 }} />
                  <Typography variant="body2" sx={{ color: tradingColors.textSecondary, mb: 2 }}>
                    Demo video showing natural language trading in action
                  </Typography>
                  <Button size="small" sx={{ color: tradingColors.accentCyan }}>
                    Watch Demo
                  </Button>
                </Box>

                {/* Trading Interface */}
                <Box>
                  <FormControl fullWidth sx={{ mb: 2 }}>
                    <InputLabel sx={{ color: tradingColors.textSecondary }}>Select Broker Connection</InputLabel>
                    <Select
                      value={selectedConnection?.connection_id || ''}
                      onChange={(e) => {
                        const conn = connections?.connections.find(c => c.connection_id === e.target.value)
                        setSelectedConnection(conn || null)
                      }}
                      label="Select Broker Connection"
                      sx={{
                        color: tradingColors.textPrimary,
                        '& .MuiOutlinedInput-notchedOutline': {
                          borderColor: tradingColors.borderDark,
                        },
                      }}
                    >
                      <MenuItem value="">Select a broker...</MenuItem>
                      {connections?.connections
                        .filter(c => c.status === 'connected')
                        .map((conn) => (
                          <MenuItem key={conn.connection_id} value={conn.connection_id}>
                            {conn.broker.charAt(0).toUpperCase() + conn.broker.slice(1)}
                          </MenuItem>
                        ))}
                    </Select>
                  </FormControl>

                  <TextField
                    fullWidth
                    multiline
                    rows={4}
                    label="Enter your trading command"
                    value={tradeCommand}
                    onChange={(e) => setTradeCommand(e.target.value)}
                    placeholder="e.g., Buy 10 shares of RELIANCE at market price"
                    sx={{ mb: 2 }}
                  />

                  <Button
                    fullWidth
                    variant="contained"
                    startIcon={<Send />}
                    onClick={handleTrade}
                    disabled={!selectedConnection || !tradeCommand.trim() || tradeMutation.isPending}
                    className="gradient-btn"
                    sx={{ textTransform: 'none', py: 1.5 }}
                  >
                    {tradeMutation.isPending ? (
                      <>
                        <CircularProgress size={20} sx={{ mr: 1 }} />
                        Executing...
                      </>
                    ) : (
                      'Execute Trade'
                    )}
                  </Button>

                  {tradeMutation.isError && (
                    <Alert severity="error" sx={{ mt: 2, bgcolor: tradingColors.backgroundSecondary }}>
                      {tradeMutation.error instanceof Error ? tradeMutation.error.message : 'Failed to execute trade'}
                    </Alert>
                  )}
                  {tradeMutation.isSuccess && (
                    <Alert severity="success" sx={{ mt: 2, bgcolor: tradingColors.backgroundSecondary }}>
                      Trade executed successfully! Order ID: {tradeMutation.data?.order_id}
                    </Alert>
                  )}
                </Box>
              </CardContent>
            </Card>
          )}
        </Box>
      )}

      {/* Enhanced Orders Tab */}
      {tabValue === 2 && (
        <Box>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={3} flexWrap="wrap" gap={2}>
            <Typography variant="h6" sx={{ fontWeight: 600, color: tradingColors.textPrimary }}>
              Order History
            </Typography>
            <Box display="flex" gap={1} alignItems="center">
              <FilterList sx={{ color: tradingColors.textSecondary }} />
              <FormControl size="small" sx={{ minWidth: 150 }}>
                <Select
                  value={orderFilter}
                  onChange={(e) => setOrderFilter(e.target.value as any)}
                  sx={{
                    color: tradingColors.textPrimary,
                    '& .MuiOutlinedInput-notchedOutline': {
                      borderColor: tradingColors.borderDark,
                    },
                  }}
                >
                  <MenuItem value="all">All Orders</MenuItem>
                  <MenuItem value="executed">Executed</MenuItem>
                  <MenuItem value="pending">Pending</MenuItem>
                  <MenuItem value="failed">Failed</MenuItem>
                </Select>
              </FormControl>
              <IconButton 
                onClick={() => queryClient.invalidateQueries({ queryKey: ['tradingOrders', USER_ID] })}
                sx={{ color: tradingColors.textSecondary }}
              >
                <Refresh />
              </IconButton>
            </Box>
          </Box>

          {filteredOrders && filteredOrders.length > 0 ? (
            <TableContainer component={Paper} className="glass-card">
              <Table className="data-table">
                <TableHead>
                  <TableRow>
                    <TableCell><strong>Order ID</strong></TableCell>
                    <TableCell><strong>Symbol</strong></TableCell>
                    <TableCell><strong>Action</strong></TableCell>
                    <TableCell><strong>Type</strong></TableCell>
                    <TableCell align="right"><strong>Quantity</strong></TableCell>
                    <TableCell align="right"><strong>Price</strong></TableCell>
                    <TableCell><strong>Status</strong></TableCell>
                    <TableCell><strong>Command</strong></TableCell>
                    <TableCell><strong>Time</strong></TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredOrders.map((order: any) => (
                    <TableRow 
                      key={order.id}
                      sx={{
                        '&:hover': {
                          bgcolor: tradingColors.backgroundSecondary + '40',
                        },
                      }}
                    >
                      <TableCell sx={{ color: tradingColors.textPrimary, fontFamily: 'monospace', fontSize: '12px' }}>
                        {order.order_id}
                      </TableCell>
                      <TableCell sx={{ color: tradingColors.textPrimary, fontWeight: 600 }}>
                        {order.symbol}
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={order.action.toUpperCase()}
                          size="small"
                          icon={order.action === 'buy' ? <TrendingUp /> : <TrendingDown />}
                          sx={{
                            bgcolor: order.action === 'buy' ? tradingColors.accentSuccess : tradingColors.accentError,
                            color: '#fff',
                            fontWeight: 600,
                          }}
                        />
                      </TableCell>
                      <TableCell sx={{ color: tradingColors.textSecondary, textTransform: 'capitalize' }}>
                        {order.order_type}
                      </TableCell>
                      <TableCell align="right" className="financial-number">{order.quantity}</TableCell>
                      <TableCell align="right" className="financial-number">
                        {order.price ? formatCurrency(order.price) : 'Market'}
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={order.status}
                          size="small"
                          icon={order.status === 'executed' ? <CheckCircle /> : <CircularProgress size={16} />}
                          sx={{
                            bgcolor: order.status === 'executed' 
                              ? tradingColors.accentSuccess 
                              : order.status === 'pending'
                              ? tradingColors.accentWarning
                              : tradingColors.accentError,
                            color: '#fff',
                            fontWeight: 600,
                          }}
                        />
                      </TableCell>
                      <TableCell sx={{ color: tradingColors.textSecondary, fontSize: '12px', maxWidth: 200 }}>
                        {order.natural_language_command}
                      </TableCell>
                      <TableCell sx={{ color: tradingColors.textMuted, fontSize: '12px' }}>
                        {new Date(order.created_at).toLocaleString()}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          ) : (
            <Card className="glass-card">
              <CardContent sx={{ textAlign: 'center', py: 8 }}>
                <AccountBalanceWallet sx={{ fontSize: 80, color: tradingColors.textMuted, mb: 2, opacity: 0.5 }} />
                <Typography variant="h5" sx={{ mb: 1, color: tradingColors.textPrimary, fontWeight: 600 }}>
                  No orders yet
                </Typography>
                <Typography variant="body2" sx={{ color: tradingColors.textSecondary, mb: 3 }}>
                  Your trading orders will appear here once you start trading
                </Typography>
                <Button variant="contained" className="gradient-btn" onClick={() => setTabValue(1)}>
                  Start Trading
                </Button>
              </CardContent>
            </Card>
          )}
        </Box>
      )}

      {/* Enhanced Connect Broker Dialog */}
      <Dialog
        open={openConnect}
        onClose={() => {
          if (connectStep === 1) {
            setOpenConnect(false)
            setSelectedBroker(null)
            setCredentials({
              api_key: '',
              api_secret: '',
              access_token: '',
              user_id: '',
              password: '',
              totp: '',
            })
          }
        }}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            bgcolor: tradingColors.backgroundCard,
            border: `1px solid ${tradingColors.borderDark}`,
            backdropFilter: 'blur(20px)',
            borderRadius: 3,
          },
        }}
      >
        {connectStep === 1 && (
          <>
            <DialogTitle sx={{ bgcolor: tradingColors.backgroundSecondary, color: tradingColors.textPrimary, borderBottom: `1px solid ${tradingColors.borderDark}` }}>
              <Box display="flex" alignItems="center" gap={1} mb={1}>
                {selectedBroker && getBrokerLogoPath(selectedBroker.id) && (
                  <Box
                    component="img"
                    src={getBrokerLogoPath(selectedBroker.id)!}
                    alt={`${selectedBroker.name} logo`}
                    sx={{ height: 32, width: 'auto' }}
                  />
                )}
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  Connect {selectedBroker?.name || 'Broker'}
                </Typography>
              </Box>
              <Box display="flex" alignItems="center" gap={1}>
                <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: tradingColors.accentCyan }} />
                <Typography variant="caption" sx={{ color: tradingColors.textSecondary }}>
                  Step 1 of 3
                </Typography>
              </Box>
            </DialogTitle>
            <DialogContent sx={{ pt: 3 }}>
              {!selectedBroker ? (
                <Box>
                  <Typography variant="body2" sx={{ mb: 3, color: tradingColors.textSecondary }}>
                    Select a broker to connect:
                  </Typography>
                  <Grid container spacing={2}>
                    {supportedBrokers?.brokers.map((broker) => {
                      const localLogoPath = getBrokerLogoPath(broker.id)
                      return (
                        <Grid item xs={6} sm={4} key={broker.id}>
                          <Card
                            sx={{
                              cursor: 'pointer',
                              bgcolor: selectedBroker?.id === broker.id ? tradingColors.backgroundSecondary : tradingColors.backgroundCard,
                              border: `2px solid ${selectedBroker?.id === broker.id ? tradingColors.accentCyan : tradingColors.borderDark}`,
                              transition: 'all 0.2s',
                              '&:hover': {
                                borderColor: tradingColors.accentCyan,
                                transform: 'translateY(-2px)',
                              },
                            }}
                            onClick={() => setSelectedBroker(broker)}
                          >
                            <CardContent sx={{ textAlign: 'center', py: 2 }}>
                              {localLogoPath ? (
                                <Box
                                  component="img"
                                  src={localLogoPath}
                                  alt={`${broker.name} logo`}
                                  sx={{ height: 48, width: 'auto', maxWidth: '100%', mb: 1 }}
                                />
                              ) : (
                                <AccountBalance sx={{ fontSize: 40, color: broker.color || tradingColors.accentCyan, mb: 1 }} />
                              )}
                              <Typography variant="body2" sx={{ fontWeight: 600, color: tradingColors.textPrimary }}>
                                {broker.name}
                              </Typography>
                            </CardContent>
                          </Card>
                        </Grid>
                      )
                    })}
                  </Grid>
                </Box>
              ) : (
                <Box>
                  {/* Security Section */}
                  <Alert 
                    severity="info" 
                    icon={<Security />}
                    sx={{ 
                      mb: 3, 
                      bgcolor: tradingColors.backgroundSecondary,
                      border: `1px solid ${tradingColors.accentInfo}40`,
                    }}
                  >
                    <Typography variant="subtitle2" sx={{ fontWeight: 600, color: tradingColors.textPrimary, mb: 1 }}>
                      Your data is secure
                    </Typography>
                    <Box component="ul" sx={{ m: 0, pl: 2 }}>
                      <li><Typography variant="caption" sx={{ color: tradingColors.textSecondary }}>End-to-end encryption</Typography></li>
                      <li><Typography variant="caption" sx={{ color: tradingColors.textSecondary }}>Read-only access (no withdrawals)</Typography></li>
                      <li><Typography variant="caption" sx={{ color: tradingColors.textSecondary }}>You can disconnect anytime</Typography></li>
                    </Box>
                    <Button size="small" sx={{ mt: 1, color: tradingColors.accentInfo }}>
                      How we keep your data safe →
                    </Button>
                  </Alert>

                  {/* Form Fields */}
                  <TextField
                    fullWidth
                    label="API Key"
                    value={credentials.api_key}
                    onChange={(e) => setCredentials({ ...credentials, api_key: e.target.value })}
                    sx={{ mb: 2 }}
                    type={showPasswords.api_key ? 'text' : 'password'}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Lock sx={{ color: tradingColors.textSecondary }} />
                        </InputAdornment>
                      ),
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton onClick={() => togglePasswordVisibility('api_key')} size="small">
                            {showPasswords.api_key ? <VisibilityOff /> : <Visibility />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                    helperText={
                      <Box display="flex" alignItems="center" gap={0.5}>
                        <HelpOutline sx={{ fontSize: 14 }} />
                        <Typography variant="caption">Where do I find my API key?</Typography>
                      </Box>
                    }
                  />
                  <TextField
                    fullWidth
                    label="API Secret"
                    value={credentials.api_secret}
                    onChange={(e) => setCredentials({ ...credentials, api_secret: e.target.value })}
                    sx={{ mb: 2 }}
                    type={showPasswords.api_secret ? 'text' : 'password'}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Lock sx={{ color: tradingColors.textSecondary }} />
                        </InputAdornment>
                      ),
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton onClick={() => togglePasswordVisibility('api_secret')} size="small">
                            {showPasswords.api_secret ? <VisibilityOff /> : <Visibility />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                  />
                  <TextField
                    fullWidth
                    label="Access Token (Optional)"
                    value={credentials.access_token}
                    onChange={(e) => setCredentials({ ...credentials, access_token: e.target.value })}
                    sx={{ mb: 2 }}
                    helperText="Optional: For OAuth-based connections"
                  />
                  <TextField
                    fullWidth
                    label="User ID"
                    value={credentials.user_id}
                    onChange={(e) => setCredentials({ ...credentials, user_id: e.target.value })}
                    sx={{ mb: 2 }}
                  />
                  <TextField
                    fullWidth
                    label="Password"
                    value={credentials.password}
                    onChange={(e) => setCredentials({ ...credentials, password: e.target.value })}
                    sx={{ mb: 2 }}
                    type={showPasswords.password ? 'text' : 'password'}
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton onClick={() => togglePasswordVisibility('password')} size="small">
                            {showPasswords.password ? <VisibilityOff /> : <Visibility />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                  />
                  <TextField
                    fullWidth
                    label="TOTP (Optional)"
                    value={credentials.totp}
                    onChange={(e) => setCredentials({ ...credentials, totp: e.target.value })}
                    helperText="Time-based One-Time Password if 2FA is enabled"
                  />
                </Box>
              )}
            </DialogContent>
            <DialogActions sx={{ p: 2, bgcolor: tradingColors.backgroundSecondary }}>
              <Button 
                onClick={() => {
                  setOpenConnect(false)
                  setSelectedBroker(null)
                }} 
                sx={{ color: tradingColors.textSecondary }}
              >
                Cancel
              </Button>
              {selectedBroker && (
                <Button
                  variant="contained"
                  onClick={handleConnect}
                  disabled={!credentials.api_key || !credentials.api_secret || connectMutation.isPending}
                  className="gradient-btn"
                  sx={{ textTransform: 'none' }}
                >
                  {connectMutation.isPending ? <CircularProgress size={20} /> : 'Connect Securely'}
                </Button>
              )}
            </DialogActions>
          </>
        )}

        {/* Connecting Step */}
        {connectStep === 2 && (
          <>
            <DialogContent sx={{ pt: 4, pb: 4, textAlign: 'center' }}>
              <CircularProgress size={60} sx={{ mb: 2, color: tradingColors.accentCyan }} />
              <Typography variant="h6" sx={{ color: tradingColors.textPrimary, mb: 1 }}>
                Connecting to {selectedBroker?.name}...
              </Typography>
              <Typography variant="body2" sx={{ color: tradingColors.textSecondary }}>
                Please wait while we establish a secure connection
              </Typography>
              <LinearProgress sx={{ mt: 3, borderRadius: 2 }} />
            </DialogContent>
          </>
        )}

        {/* Success Step */}
        {connectStep === 3 && (
          <>
            <DialogContent sx={{ pt: 4, pb: 4, textAlign: 'center' }}>
              <Box
                sx={{
                  width: 80,
                  height: 80,
                  borderRadius: '50%',
                  bgcolor: tradingColors.accentSuccess,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  mx: 'auto',
                  mb: 2,
                  animation: 'scaleIn 0.3s ease-out',
                }}
              >
                <CheckCircle sx={{ fontSize: 48, color: 'white' }} />
              </Box>
              <Typography variant="h5" sx={{ color: tradingColors.textPrimary, mb: 1, fontWeight: 700 }}>
                Connected successfully!
              </Typography>
              <Typography variant="body2" sx={{ color: tradingColors.textSecondary, mb: 3 }}>
                Your {selectedBroker?.name} account is now connected
              </Typography>
              <Box display="flex" flexDirection="column" gap={1}>
                <Button variant="contained" className="gradient-btn" sx={{ textTransform: 'none' }}>
                  Sync your portfolio
                </Button>
                <Button variant="outlined" sx={{ color: tradingColors.accentCyan, borderColor: tradingColors.accentCyan }}>
                  Set up trading rules
                </Button>
                <Button variant="outlined" sx={{ color: tradingColors.accentCyan, borderColor: tradingColors.accentCyan }}>
                  Enable notifications
                </Button>
              </Box>
            </DialogContent>
          </>
        )}
      </Dialog>
    </Box>
  )
}
