import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@mui/material/styles';
import {
  Box,
  Typography,
  Grid,
  Card,
  Button,
  Avatar,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  CircularProgress,
  IconButton,
  Fab,
  Alert,
  Divider,
} from '@mui/material';
import {
  AccountBalanceWallet as WalletIcon,
  ArrowDownward as ArrowDownwardIcon,
  ArrowUpward as ArrowUpwardIcon,
  Add as AddIcon,
  Close as CloseIcon,
  PersonAdd as PersonAddIcon,
} from '@mui/icons-material';
import { useDebtStore, useContactStore, useAuthStore } from '../store';
import type { Payment } from '../store';

/**
 * DashboardPage: The home dashboard representing an overview of active debts.
 * Renders statistical cards (outstanding balance, lent, borrowed sums),
 * a trend line chart of monthly balances, a log of recent payment activities,
 * and a quick action dialog to log a new debt record.
 */
const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const theme = useTheme();
  
  // Stores
  const { user } = useAuthStore();
  const {
    dashboardSummary,
    debts,
    fetchSummary,
    fetchDebts,
    fetchPayments,
    payments,
    createDebt,
  } = useDebtStore();
  const { contacts, fetchContacts, createContact } = useContactStore();

  /**
   * Memoized: Calculates the total active outstanding debts (receivable/lent vs payable/borrowed)
   * grouped month-by-month for the first 6 months of the current year.
   * This forms the dataset used to render the SVG line chart.
   */
  const monthlyData = React.useMemo(() => {
    const currentYear = new Date().getFullYear();
    // Indices for Jan, Feb, Mar, Apr, May, Jun
    const monthIndicesList = [0, 1, 2, 3, 4, 5];
    
    const calculatedDataset = monthIndicesList.map((monthIndex) => {
      // Find the final timestamp limit of the target month
      const cutoffDate = new Date(currentYear, monthIndex + 1, 0, 23, 59, 59, 999);
      
      let totalTheyOweMe = 0;
      let totalIOweThem = 0;
      
      // Calculate outstanding balances by checking when debts were registered and what payments have been logged
      debts.forEach((debt) => {
        const debtCreatedDate = new Date(debt.created_at);
        
        // Only include debts created on or before this month's cutoff limit
        if (debtCreatedDate <= cutoffDate) {
          const debtPayments = payments[debt.id] || [];
          
          // Sum up payments logged towards this debt on or before this month's limit
          let paidSum = 0;
          debtPayments.forEach((payment) => {
            const paymentPaidDate = new Date(payment.paid_at);
            if (paymentPaidDate <= cutoffDate) {
              paidSum = paidSum + payment.amount;
            }
          });
          
          // Unpaid remainder
          const outstandingRemainder = debt.amount - paidSum;
          let outstandingAmount = 0;
          if (outstandingRemainder > 0) {
            outstandingAmount = outstandingRemainder;
          }
          
          // Add to respective direction tally
          if (debt.direction === 'they_owe_me') {
            totalTheyOweMe = totalTheyOweMe + outstandingAmount;
          } else {
            totalIOweThem = totalIOweThem + outstandingAmount;
          }
        }
      });
      
      return {
        theyOweMe: totalTheyOweMe,
        iOweThem: totalIOweThem,
      };
    });
    
    return calculatedDataset;
  }, [debts, payments]);

  /**
   * Memoized: Determines the peak vertical value of the chart dataset
   * to dynamically scale the SVG height coordinates.
   */
  const chartVerticalMaxLimit = React.useMemo(() => {
    let currentPeak = 0;
    
    monthlyData.forEach((monthDataPoint) => {
      if (monthDataPoint.theyOweMe > currentPeak) {
        currentPeak = monthDataPoint.theyOweMe;
      }
      if (monthDataPoint.iOweThem > currentPeak) {
        currentPeak = monthDataPoint.iOweThem;
      }
    });
    
    // Fallback to 1000 if all values are zero, otherwise pad by 10%
    if (currentPeak === 0) {
      return 1000;
    }
    
    const paddedPeak = currentPeak * 1.1;
    return paddedPeak;
  }, [monthlyData]);

  /**
   * Helper function to construct a smooth SVG Cubic Bezier line path string for the chart curves.
   * Maps 6 data points corresponding to month indices spaced horizontally by 160 pixels.
   * @param {'theyOweMe' | 'iOweThem'} directionKey - Specifies which line to plot.
   * @returns {string} The path string format: "M x y C cpX1 cpY1, cpX2 cpY2, x2 y2 ..."
   */
  const getChartLinePath = (directionKey: 'theyOweMe' | 'iOweThem'): string => {
    const horizontalSpacing = 160;
    const canvasHeight = 210;
    const innerGraphHeight = 170;

    const coordinatesPoints = monthlyData.map((monthDataPoint, index) => {
      const coordinateX = index * horizontalSpacing;
      
      // Scale vertical coordinate y inversely (since SVG y=0 is at the top)
      const ratio = monthDataPoint[directionKey] / chartVerticalMaxLimit;
      const coordinateY = canvasHeight - ratio * innerGraphHeight;
      
      return { x: coordinateX, y: coordinateY };
    });
    
    // Start Path string: Move to first coordinates
    const startPoint = coordinatesPoints[0];
    let calculatedPathString = `M ${startPoint.x} ${startPoint.y}`;
    
    const controlPointOffset = 80; // determines curve smoothness curve width
    
    for (let index = 0; index < coordinatesPoints.length - 1; index = index + 1) {
      const currentPoint = coordinatesPoints[index];
      const nextPoint = coordinatesPoints[index + 1];
      
      // Control points logic for cubic bezier smooth curvatures
      const controlPointX1 = currentPoint.x + controlPointOffset;
      const controlPointY1 = currentPoint.y;
      const controlPointX2 = nextPoint.x - controlPointOffset;
      const controlPointY2 = nextPoint.y;
      
      calculatedPathString = calculatedPathString + ` C ${controlPointX1} ${controlPointY1}, ${controlPointX2} ${controlPointY2}, ${nextPoint.x} ${nextPoint.y}`;
    }
    
    return calculatedPathString;
  };

  // State
  const [isPageLoading, setIsPageLoading] = useState(true);
  const [recentPaymentsList, setRecentPaymentsList] = useState<Array<Payment & { contactName: string; direction: string }>>([]);

  // Create Debt Modal Form visibility and controls
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedContactId, setSelectedContactId] = useState('');
  const [debtDirection, setDebtDirection] = useState<'they_owe_me' | 'i_owe_them'>('they_owe_me');
  const [debtAmountString, setDebtAmountString] = useState('');
  const [debtCurrency, setDebtCurrency] = useState('TJS');
  const [debtDescription, setDebtDescription] = useState('');
  const [debtDueDateString, setDebtDueDateString] = useState('');
  
  const [isSubmittingForm, setIsSubmittingForm] = useState(false);
  const [formValidationErrorMsg, setFormValidationErrorMsg] = useState<string | null>(null);

  const [isCreatingNewContact, setIsCreatingNewContact] = useState(false);
  const [newContactName, setNewContactName] = useState('');

  // Initial load of critical statistics and records
  useEffect(() => {
    const loadDashboardData = async () => {
      setIsPageLoading(true);
      try {
        await Promise.all([
          fetchSummary(),
          fetchDebts(),
          fetchContacts(),
        ]);
      } catch (err) {
        console.error('Error fetching dashboard database records', err);
      } finally {
        setIsPageLoading(false);
      }
    };
    
    loadDashboardData();
  }, [fetchSummary, fetchDebts, fetchContacts]);

  // Aggregate and sort the most recent payment transactions logged
  useEffect(() => {
    const aggregatePayments = async () => {
      // Do nothing if no debts are loaded
      if (debts.length === 0) {
        return;
      }
      
      try {
        const promises = debts.map(async (currentDebt) => {
          // Fetch payment array linked to current debt record
          const loggedPayments = await fetchPayments(currentDebt.id);
          
          // Lookup contact details linked to this debt
          const matchingContact = contacts.find((contact) => contact.id === currentDebt.contact_id);
          const resolvedContactName = matchingContact ? matchingContact.name : t('common.not_found');
          
          const decoratedPayments = loggedPayments.map((payment) => {
            return {
              ...payment,
              contactName: resolvedContactName,
              direction: currentDebt.direction,
            };
          });
          
          return decoratedPayments;
        });
        
        const nestedPaymentsList = await Promise.all(promises);
        const flattenedPayments = nestedPaymentsList.flat();
        
        // Sort payments by timestamp: newest first
        flattenedPayments.sort((firstPayment, secondPayment) => {
          const firstTime = new Date(firstPayment.paid_at).getTime();
          const secondTime = new Date(secondPayment.paid_at).getTime();
          return secondTime - firstTime;
        });
        
        // Select top 10 recent transactions
        const topTenPayments = flattenedPayments.slice(0, 10);
        setRecentPaymentsList(topTenPayments);
      } catch (err) {
        console.error('Failed to compile recent payments feed', err);
      }
    };
    
    aggregatePayments();
  }, [debts, contacts, fetchPayments, t]);

  const handleOpenAddModal = () => {
    setFormValidationErrorMsg(null);
    setSelectedContactId('');
    setDebtAmountString('');
    setDebtDescription('');
    setDebtDueDateString('');
    setIsCreatingNewContact(false);
    setNewContactName('');
    setIsAddModalOpen(true);
  };

  /**
   * Submits the create debt form payload.
   */
  const handleCreateDebtSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    
    const parsedAmount = Number(debtAmountString);
    const hasValidAmount = !isNaN(parsedAmount) && parsedAmount > 0;
    
    if (isCreatingNewContact) {
      if (!newContactName.trim()) {
        setFormValidationErrorMsg(t('dashboard.error_fields'));
        return;
      }
    } else {
      if (selectedContactId === '') {
        setFormValidationErrorMsg(t('dashboard.error_fields'));
        return;
      }
    }

    if (!hasValidAmount) {
      setFormValidationErrorMsg(t('dashboard.error_fields'));
      return;
    }
    
    setIsSubmittingForm(true);
    setFormValidationErrorMsg(null);
    
    try {
      let contactIdToUse = selectedContactId;
      
      if (isCreatingNewContact) {
        const newContact = await createContact({ name: newContactName });
        contactIdToUse = newContact.id;
      }

      await createDebt({
        contact_id: contactIdToUse,
        direction: debtDirection,
        amount: parsedAmount,
        currency: debtCurrency,
        description: debtDescription || undefined,
        due_date: debtDueDateString || undefined,
      });
      
      setIsAddModalOpen(false);
      setIsCreatingNewContact(false);
      setNewContactName('');
      await fetchDebts(); // Refresh database listings
      await fetchContacts(); // Refresh contact list
    } catch (caughtError: unknown) {
      const errorDetails = caughtError as { response?: { data?: { error?: string } }; message?: string };
      
      let parsedErrorMessage = t('dashboard.error_create');
      if (errorDetails.response && errorDetails.response.data && errorDetails.response.data.error) {
        parsedErrorMessage = errorDetails.response.data.error;
      } else if (errorDetails.message) {
        parsedErrorMessage = errorDetails.message;
      }
      
      setFormValidationErrorMsg(parsedErrorMessage);
    } finally {
      setIsSubmittingForm(false);
    }
  };

  // Display loading page overlay spinner
  if (isPageLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <CircularProgress sx={{ color: 'primary.main' }} />
      </Box>
    );
  }

  /**
   * Formats numeric currency values nicely.
   */
  const formatCurrencyAmount = (numericValue: number, currencyCode = 'TJS'): string => {
    const formattedString = numericValue.toLocaleString('ru-RU', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    return `${formattedString} ${currencyCode}`;
  };

  // Pre-load default dashboard balance metrics if state is uninitialized
  const outstandingMetrics = dashboardSummary?.outstanding || {
    they_owe_me: 0,
    i_owe_them: 0,
    net_balance: 0,
  };

  // Dynamic visual layout colors/values
  const hasPositiveBalance = outstandingMetrics.net_balance >= 0;
  const netBalanceTextColor = hasPositiveBalance ? 'secondary.main' : 'error.main';
  const chartMonthsLabels = (t('dashboard.chart_months', { returnObjects: true }) as string[]) || [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'
  ];

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      {/* 1. Welcome and Page Header */}
      <Box>
        <Typography
          variant="h3"
          sx={{
            fontFamily: 'Manrope, sans-serif',
            fontWeight: 800,
            color: 'text.primary',
            fontSize: { xs: '24px', md: '32px' },
          }}
        >
          {t('dashboard.welcome', { name: user?.name || 'Далер' })}
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
          {t('dashboard.finance_overview')}
        </Typography>
      </Box>

      {/* 2. Summary Metric Cards Grid */}
      <Grid container spacing={3}>
        {/* Metric A: Net balance card */}
        <Grid size={{ xs: 12, md: 4 }}>
          <Card
            sx={{
              bgcolor: 'background.paper',
              height: 140,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              p: 2,
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <Box sx={{ bgcolor: 'rgba(255, 179, 173, 0.1)', p: 1, borderRadius: '12px', display: 'flex' }}>
                <WalletIcon sx={{ color: 'warning.main' }} />
              </Box>
              <Typography
                variant="overline"
                sx={{ color: 'text.secondary', fontWeight: 600, letterSpacing: '0.05em' }}
              >
                {t('dashboard.net_balance')}
              </Typography>
            </Box>
            <Box>
              <Typography
                sx={{
                  fontFamily: 'Manrope, sans-serif',
                  fontWeight: 800,
                  fontSize: '28px',
                  color: netBalanceTextColor,
                }}
              >
                {formatCurrencyAmount(outstandingMetrics.net_balance, 'TJS')}
              </Typography>
              <Box sx={{ height: 4, bgcolor: 'divider', borderRadius: '2px', mt: 1, overflow: 'hidden' }}>
                <Box
                  sx={{
                    height: '100%',
                    bgcolor: netBalanceTextColor,
                    width: '75%',
                  }}
                />
              </Box>
            </Box>
          </Card>
        </Grid>

        {/* Metric B: Receivables / Lent card */}
        <Grid size={{ xs: 12, md: 4 }}>
          <Card
            sx={{
              bgcolor: 'background.paper',
              height: 140,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              p: 2,
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <Box sx={{ bgcolor: 'rgba(74, 225, 118, 0.1)', p: 1, borderRadius: '12px', display: 'flex' }}>
                <ArrowDownwardIcon sx={{ color: 'secondary.main' }} />
              </Box>
              <Typography
                variant="overline"
                sx={{ color: 'text.secondary', fontWeight: 600, letterSpacing: '0.05em' }}
              >
                {t('dashboard.they_owe_me')}
              </Typography>
            </Box>
            <Box>
              <Typography
                sx={{
                  fontFamily: 'Manrope, sans-serif',
                  fontWeight: 800,
                  fontSize: '28px',
                  color: 'secondary.main',
                }}
              >
                {formatCurrencyAmount(outstandingMetrics.they_owe_me, 'TJS')}
              </Typography>
              <Box sx={{ height: 4, bgcolor: 'rgba(74, 225, 118, 0.1)', borderRadius: '2px', mt: 1, overflow: 'hidden' }}>
                <Box sx={{ height: '100%', bgcolor: 'secondary.main', width: '50%' }} />
              </Box>
            </Box>
          </Card>
        </Grid>

        {/* Metric C: Payables / Borrowed card */}
        <Grid size={{ xs: 12, md: 4 }}>
          <Card
            sx={{
              bgcolor: 'background.paper',
              height: 140,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              p: 2,
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <Box sx={{ bgcolor: 'rgba(255, 84, 81, 0.1)', p: 1, borderRadius: '12px', display: 'flex' }}>
                <ArrowUpwardIcon sx={{ color: 'error.main' }} />
              </Box>
              <Typography
                variant="overline"
                sx={{ color: 'text.secondary', fontWeight: 600, letterSpacing: '0.05em' }}
              >
                {t('dashboard.borrowed')}
              </Typography>
            </Box>
            <Box>
              <Typography
                sx={{
                  fontFamily: 'Manrope, sans-serif',
                  fontWeight: 800,
                  fontSize: '28px',
                  color: 'error.main',
                }}
              >
                {formatCurrencyAmount(outstandingMetrics.i_owe_them, 'TJS')}
              </Typography>
              <Box sx={{ height: 4, bgcolor: 'rgba(255, 84, 81, 0.1)', borderRadius: '2px', mt: 1, overflow: 'hidden' }}>
                <Box sx={{ height: '100%', bgcolor: 'error.main', width: '25%' }} />
              </Box>
            </Box>
          </Card>
        </Grid>
      </Grid>

      {/* 3. Spline chart & Recent payments feed */}
      <Grid container spacing={3} sx={{ alignItems: 'flex-start' }}>
        {/* Trend Area */}
        <Grid size={{ xs: 12, lg: 8 }}>
          <Card sx={{ p: 3, borderRadius: '20px' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4, flexWrap: 'wrap', gap: 2 }}>
              <Typography variant="h5" sx={{ fontFamily: 'Manrope, sans-serif', fontWeight: 700, color: 'text.primary', fontSize: '18px' }}>
                {t('dashboard.monthly_overview')}
              </Typography>
              <Box sx={{ display: 'flex', gap: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Box sx={{ width: 10, height: 10, bgcolor: 'secondary.main', borderRadius: '50%' }} />
                  <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 500 }}>{t('common.lent')}</Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Box sx={{ width: 10, height: 10, bgcolor: 'error.main', borderRadius: '50%' }} />
                  <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 500 }}>{t('common.borrowed')}</Typography>
                </Box>
              </Box>
            </Box>

            {/* Sparkline Custom SVG Curve Chart */}
            <Box sx={{ position: 'relative', height: 260, display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', pt: 2 }}>
              {/* Background grid lines */}
              <Box sx={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', pointerEvents: 'none' }}>
                <Divider sx={{ borderColor: 'divider' }} />
                <Divider sx={{ borderColor: 'divider' }} />
                <Divider sx={{ borderColor: 'divider' }} />
                <Divider sx={{ borderColor: 'divider' }} />
              </Box>

              <svg
                style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
                preserveAspectRatio="none"
                viewBox="0 0 800 240"
              >
                {/* Curve A: Lent Line (Green) */}
                <path
                  d={getChartLinePath('theyOweMe')}
                  fill="none"
                  stroke={theme.palette.secondary.main}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
                {/* Curve B: Borrowed Line (Red) */}
                <path
                  d={getChartLinePath('iOweThem')}
                  fill="none"
                  stroke={theme.palette.error.main}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
              </svg>

              {/* Month labels at bottom of chart */}
              <Box sx={{ position: 'absolute', bottom: -24, left: 0, right: 0, display: 'flex', justifyContent: 'space-between', px: 1 }}>
                {chartMonthsLabels.map((monthLabel) => (
                  <Typography key={monthLabel} variant="caption" sx={{ color: 'text.secondary', opacity: 0.6, fontSize: '11px' }}>
                    {monthLabel}
                  </Typography>
                ))}
              </Box>
            </Box>
          </Card>
        </Grid>

        {/* Recent payment ledger sidebar */}
        <Grid size={{ xs: 12, lg: 4 }}>
          <Card sx={{ borderRadius: '20px', display: 'flex', flexDirection: 'column', maxHeight: 375 }}>
            <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid', borderColor: 'divider' }}>
              <Typography variant="h5" sx={{ fontFamily: 'Manrope, sans-serif', fontWeight: 700, color: 'text.primary', fontSize: '16px' }}>
                {t('dashboard.recent_payments')}
              </Typography>
              <Button size="small" sx={{ color: 'primary.main', fontWeight: 600 }} onClick={() => navigate('/debts')}>
                {t('dashboard.view_all')}
              </Button>
            </Box>
            <Box sx={{ overflowY: 'auto', flexGrow: 1 }}>
              {recentPaymentsList.length === 0 ? (
                <Box sx={{ py: 6, px: 2, textAlign: 'center' }}>
                  <Typography variant="body2" sx={{ color: 'text.secondary', opacity: 0.5 }}>
                    {t('dashboard.no_payments')}
                  </Typography>
                </Box>
              ) : (
                recentPaymentsList.map((payment) => {
                  const isReceivable = payment.direction === 'they_owe_me';
                  
                  let avatarBgColor = 'rgba(255, 84, 81, 0.1)';
                  let avatarTextColor = 'error.main';
                  let directionPrefix = '-';
                  let contactLabelText = `${t('dashboard.to', { defaultValue: 'К' })} ${payment.contactName}`;
                  
                  if (isReceivable) {
                    avatarBgColor = 'rgba(74, 225, 118, 0.1)';
                    avatarTextColor = 'secondary.main';
                    directionPrefix = '+';
                    contactLabelText = `${t('dashboard.from', { defaultValue: 'От' })} ${payment.contactName}`;
                  }

                  return (
                    <Box
                      key={payment.id}
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        px: 2,
                        py: 1.5,
                        borderBottom: '1px solid',
                        borderColor: 'divider',
                        transition: 'background-color 0.2s',
                        '&:hover': { bgcolor: 'action.hover' },
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Avatar
                          sx={{
                            width: 32,
                            height: 32,
                            bgcolor: avatarBgColor,
                            color: avatarTextColor,
                          }}
                        >
                          {isReceivable ? (
                            <ArrowDownwardIcon sx={{ fontSize: 16 }} />
                          ) : (
                            <ArrowUpwardIcon sx={{ fontSize: 16 }} />
                          )}
                        </Avatar>
                        <Box>
                          <Typography sx={{ fontSize: '13px', fontWeight: 600, color: 'text.primary' }}>
                            {contactLabelText}
                          </Typography>
                          <Typography sx={{ fontSize: '10px', color: 'text.secondary', opacity: 0.6 }}>
                            {new Date(payment.paid_at).toLocaleDateString('ru-RU')}
                          </Typography>
                        </Box>
                      </Box>
                      <Typography
                        sx={{
                          fontFamily: 'Manrope, sans-serif',
                          fontWeight: 700,
                          fontSize: '13px',
                          color: avatarTextColor,
                        }}
                      >
                        {directionPrefix}{payment.amount}
                      </Typography>
                    </Box>
                  );
                })
              )}
            </Box>
          </Card>
        </Grid>
      </Grid>

      {/* Floating Action Button (FAB) to trigger new debt record */}
      <Fab
        onClick={handleOpenAddModal}
        sx={{
          position: 'fixed',
          bottom: { xs: 80, md: 32 },
          right: 32,
          bgcolor: 'primary.main',
          color: '#ffffff',
          '&:hover': { bgcolor: 'primary.dark' },
        }}
      >
        <AddIcon />
      </Fab>

      {/* QUICK ADD NEW DEBT DIALOG */}
      <Dialog open={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} fullWidth maxWidth="xs">
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pb: 1 }}>
          <Typography variant="h6" sx={{ fontFamily: 'Manrope, sans-serif', fontWeight: 700 }}>
            {t('debts.modal_add_title')}
          </Typography>
          <IconButton onClick={() => setIsAddModalOpen(false)} sx={{ color: 'text.secondary' }}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <Box component="form" onSubmit={handleCreateDebtSubmit}>
          <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            {formValidationErrorMsg && (
              <Alert severity="error">
                {formValidationErrorMsg}
              </Alert>
            )}

            {/* Target Contact Section */}
            <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
              {isCreatingNewContact ? (
                <TextField
                  label={t('contacts.name_label', { defaultValue: 'Имя контакта' })}
                  size="small"
                  required
                  fullWidth
                  value={newContactName}
                  onChange={(event) => setNewContactName(event.target.value)}
                  disabled={isSubmittingForm}
                  slotProps={{ inputLabel: { style: { color: 'text.secondary' } } }}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(0, 0, 0, 0.2)' : theme.palette.background.default,
                      color: 'text.primary',
                      '& fieldset': { borderColor: 'divider' },
                      '&:hover fieldset': { borderColor: 'text.secondary' },
                      '&.Mui-focused fieldset': { borderColor: 'primary.main' },
                    },
                  }}
                />
              ) : (
                <FormControl fullWidth size="small">
                  <InputLabel sx={{ color: 'text.secondary' }}>{t('debts.filter_contact')}</InputLabel>
                  <Select
                    value={selectedContactId}
                    onChange={(event) => setSelectedContactId(event.target.value)}
                    label={t('debts.filter_contact')}
                    required
                    sx={{
                      bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(0, 0, 0, 0.2)' : theme.palette.background.default,
                      color: 'text.primary',
                      '& .MuiOutlinedInput-notchedOutline': { borderColor: 'divider' },
                    }}
                  >
                    {contacts.length === 0 ? (
                      <MenuItem disabled>
                        {t('dashboard.no_contacts_create_first', {
                          defaultValue: 'Нет контактов. Создайте в разделе Контакты.'
                        })}
                      </MenuItem>
                    ) : (
                      contacts.map((contact) => (
                        <MenuItem key={contact.id} value={contact.id}>
                          {contact.name}
                        </MenuItem>
                      ))
                    )}
                  </Select>
                </FormControl>
              )}
              <IconButton
                onClick={() => {
                  setIsCreatingNewContact(!isCreatingNewContact);
                  // Reset whichever field is not active
                  if (!isCreatingNewContact) {
                    setSelectedContactId('');
                  } else {
                    setNewContactName('');
                  }
                }}
                disabled={isSubmittingForm}
                sx={{
                  bgcolor: 'action.hover',
                  color: isCreatingNewContact ? 'error.main' : 'primary.main',
                  p: 1,
                  borderRadius: '8px',
                  '&:hover': { bgcolor: 'action.selected' }
                }}
                title={isCreatingNewContact ? t('common.cancel') : t('contacts.btn_add', { defaultValue: 'Добавить контакт' })}
              >
                {isCreatingNewContact ? <CloseIcon /> : <PersonAddIcon />}
              </IconButton>
            </Box>

            {/* Select Direction */}
            <FormControl fullWidth size="small">
              <InputLabel sx={{ color: 'text.secondary' }}>{t('debts.modal_edit_direction')}</InputLabel>
              <Select
                value={debtDirection}
                onChange={(event) => setDebtDirection(event.target.value as 'they_owe_me' | 'i_owe_them')}
                label={t('debts.modal_edit_direction')}
                required
                sx={{
                  bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(0, 0, 0, 0.2)' : theme.palette.background.default,
                  color: 'text.primary',
                  '& .MuiOutlinedInput-notchedOutline': { borderColor: 'divider' },
                }}
              >
                <MenuItem value="they_owe_me">{t('dashboard.form_direction_lent')}</MenuItem>
                <MenuItem value="i_owe_them">{t('dashboard.form_direction_borrowed')}</MenuItem>
              </Select>
            </FormControl>

            {/* Input Amount */}
            <TextField
              label={t('debts.modal_edit_amount')}
              type="number"
              size="small"
              required
              fullWidth
              value={debtAmountString}
              onChange={(event) => setDebtAmountString(event.target.value)}
              disabled={isSubmittingForm}
              slotProps={{ inputLabel: { style: { color: 'text.secondary' } } }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(0, 0, 0, 0.2)' : theme.palette.background.default,
                  color: 'text.primary',
                  '& fieldset': { borderColor: 'divider' },
                  '&:hover fieldset': { borderColor: 'text.secondary' },
                  '&.Mui-focused fieldset': { borderColor: 'primary.main' },
                },
              }}
            />

            {/* Select Currency */}
            <FormControl fullWidth size="small">
              <InputLabel sx={{ color: 'text.secondary' }}>{t('debts.modal_add_currency')}</InputLabel>
              <Select
                value={debtCurrency}
                onChange={(event) => setDebtCurrency(event.target.value)}
                label={t('debts.modal_add_currency')}
                required
                sx={{
                  bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(0, 0, 0, 0.2)' : theme.palette.background.default,
                  color: 'text.primary',
                  '& .MuiOutlinedInput-notchedOutline': { borderColor: 'divider' },
                }}
              >
                <MenuItem value="TJS">{t('common.currency_somoni')}</MenuItem>
                <MenuItem value="USD">{t('common.currency_usd')}</MenuItem>
                <MenuItem value="RUB">{t('common.currency_rub')}</MenuItem>
              </Select>
            </FormControl>

            {/* Input Description */}
            <TextField
              label={t('debts.modal_edit_desc')}
              size="small"
              fullWidth
              multiline
              rows={2}
              value={debtDescription}
              onChange={(event) => setDebtDescription(event.target.value)}
              disabled={isSubmittingForm}
              slotProps={{ inputLabel: { style: { color: 'text.secondary' } } }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(0, 0, 0, 0.2)' : theme.palette.background.default,
                  color: 'text.primary',
                  '& fieldset': { borderColor: 'divider' },
                  '&:hover fieldset': { borderColor: 'text.secondary' },
                  '&.Mui-focused fieldset': { borderColor: 'primary.main' },
                },
              }}
            />

            {/* Input Due Date */}
            <TextField
              label={t('debts.modal_edit_due')}
              type="date"
              size="small"
              fullWidth
              value={debtDueDateString}
              onChange={(event) => setDebtDueDateString(event.target.value)}
              disabled={isSubmittingForm}
              slotProps={{ inputLabel: { shrink: true, style: { color: 'text.secondary' } } }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(0, 0, 0, 0.2)' : theme.palette.background.default,
                  color: 'text.primary',
                  '& fieldset': { borderColor: 'divider' },
                  '&:hover fieldset': { borderColor: 'text.secondary' },
                  '&.Mui-focused fieldset': { borderColor: 'primary.main' },
                },
              }}
            />
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 3, pt: 1 }}>
            <Button onClick={() => setIsAddModalOpen(false)} sx={{ color: 'text.secondary', fontWeight: 600 }}>
              {t('common.cancel')}
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={isSubmittingForm}
              sx={{ bgcolor: 'primary.main', fontWeight: 700 }}
            >
              {isSubmittingForm ? <CircularProgress size={20} /> : t('common.save')}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>
    </Box>
  );
};

export default DashboardPage;

