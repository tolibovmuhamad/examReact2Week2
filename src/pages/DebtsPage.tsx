import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Box,
  Typography,
  Grid,
  Card,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  IconButton,
  Menu,
  MenuItem as MuiMenuItem,
  LinearProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
  Alert,
  Avatar,
  Chip,
  Divider,
} from '@mui/material';
import {
  TrendingUp as TrendingUpIcon,
  CalendarToday as CalendarIcon,
  Verified as VerifiedIcon,
  Search as SearchIcon,
  Tune as TuneIcon,
  MoreVert as MoreVertIcon,
  Close as CloseIcon,
  Add as AddIcon,
  PersonAdd as PersonAddIcon,
} from '@mui/icons-material';
import { useDebtStore, useContactStore, useFolderStore } from '../store';
import type { Debt, Payment } from '../store';

/**
 * DebtsPage: Component that displays the main list of all recorded debts.
 * Includes capabilities to search, filter by contact or folders, log partial payments,
 * view payments history logs, edit details of a debt, or add a brand new record.
 */
const DebtsPage: React.FC = () => {
  const { t } = useTranslation();
  
  // Stores
  const {
    debts,
    fetchDebts,
    fetchPayments,
    addPayment,
    updateDebt,
    deleteDebt,
    createDebt,
    payments,
  } = useDebtStore();
  const { contacts, fetchContacts, createContact } = useContactStore();
  const { folders, fetchFolders } = useFolderStore();

  // Loading indicator for fetching initialization data
  const [isLoadingData, setIsLoadingData] = useState(true);
  
  // Search and filter inputs
  const [searchQuery, setSearchQuery] = useState('');
  const [filterContactId, setFilterContactId] = useState('all');
  const [filterFolderId, setFilterFolderId] = useState('all');

  // Popup menu anchors
  const [rowMenuAnchorElement, setRowMenuAnchorElement] = useState<null | HTMLElement>(null);
  const [currentlySelectedDebt, setCurrentlySelectedDebt] = useState<Debt | null>(null);

  // Modal Dialog visibilities
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Modal Form Inputs: Add Payment
  const [paymentAmountString, setPaymentAmountString] = useState('');
  const [paymentNoteString, setPaymentNoteString] = useState('');
  const [paymentsHistoryList, setPaymentsHistoryList] = useState<Payment[]>([]);
  const [isLoadingPaymentsHistory, setIsLoadingPaymentsHistory] = useState(false);

  // Modal Form Inputs: Edit Debt
  const [editAmountString, setEditAmountString] = useState('');
  const [editDirection, setEditDirection] = useState<'they_owe_me' | 'i_owe_them'>('they_owe_me');
  const [editDescriptionString, setEditDescriptionString] = useState('');
  const [editDueDateString, setEditDueDateString] = useState('');
  const [editStatus, setEditStatus] = useState<'pending' | 'partial' | 'paid'>('pending');

  // Modal Form Inputs: Add Debt
  const [addContactId, setAddContactId] = useState('');
  const [addDirection, setAddDirection] = useState<'they_owe_me' | 'i_owe_them'>('they_owe_me');
  const [addAmountString, setAddAmountString] = useState('');
  const [addCurrency, setAddCurrency] = useState('TJS');
  const [addDescriptionString, setAddDescriptionString] = useState('');
  const [addDueDateString, setAddDueDateString] = useState('');

  // Form submit state and general error handling
  const [isSubmittingForm, setIsSubmittingForm] = useState(false);
  const [actionErrorMessage, setActionErrorMessage] = useState<string | null>(null);

  const [isCreatingNewContact, setIsCreatingNewContact] = useState(false);
  const [newContactName, setNewContactName] = useState('');

  // Initial load of databases
  useEffect(() => {
    const loadPageData = async () => {
      setIsLoadingData(true);
      try {
        await Promise.all([
          fetchDebts(),
          fetchContacts(),
          fetchFolders(),
        ]);
      } catch (err) {
        console.error('Failed to load debts page data dependencies', err);
      } finally {
        setIsLoadingData(false);
      }
    };
    
    loadPageData();
  }, [fetchDebts, fetchContacts, fetchFolders]);

  const handleRowMenuOpen = (event: React.MouseEvent<HTMLButtonElement>, debt: Debt) => {
    setRowMenuAnchorElement(event.currentTarget);
    setCurrentlySelectedDebt(debt);
  };

  const handleRowMenuClose = () => {
    setRowMenuAnchorElement(null);
  };

  // ----------------------------------------------------
  // Action Handlers to open dialogs
  // ----------------------------------------------------
  const handleOpenAddPayment = () => {
    setPaymentAmountString('');
    setPaymentNoteString('');
    setActionErrorMessage(null);
    setIsPaymentModalOpen(true);
    handleRowMenuClose();
  };

  const handleOpenViewPayments = async () => {
    if (!currentlySelectedDebt) {
      return;
    }
    
    setIsLoadingPaymentsHistory(true);
    setIsHistoryModalOpen(true);
    handleRowMenuClose();
    
    try {
      const list = await fetchPayments(currentlySelectedDebt.id);
      setPaymentsHistoryList(list);
    } catch (err) {
      console.error('Failed to load payments history for debt', err);
    } finally {
      setIsLoadingPaymentsHistory(false);
    }
  };

  const handleOpenEdit = () => {
    if (!currentlySelectedDebt) {
      return;
    }
    
    setEditAmountString(currentlySelectedDebt.amount.toString());
    setEditDirection(currentlySelectedDebt.direction);
    setEditDescriptionString(currentlySelectedDebt.description || '');
    
    // Clean and format date to fit input (YYYY-MM-DD)
    let initialDate = '';
    if (currentlySelectedDebt.due_date) {
      initialDate = currentlySelectedDebt.due_date.substring(0, 10);
    }
    
    setEditDueDateString(initialDate);
    setEditStatus(currentlySelectedDebt.status);
    setActionErrorMessage(null);
    setIsEditModalOpen(true);
    handleRowMenuClose();
  };

  const handleOpenAdd = () => {
    setAddContactId('');
    setAddDirection('they_owe_me');
    setAddAmountString('');
    setAddDescriptionString('');
    setAddDueDateString('');
    setActionErrorMessage(null);
    setIsCreatingNewContact(false);
    setNewContactName('');
    setIsAddModalOpen(true);
  };

  // ----------------------------------------------------
  // Action Handlers to submit form changes
  // ----------------------------------------------------
  const handleAddPaymentSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    
    const amount = Number(paymentAmountString);
    if (!currentlySelectedDebt || isNaN(amount) || amount <= 0) {
      return;
    }
    
    setIsSubmittingForm(true);
    setActionErrorMessage(null);
    
    try {
      await addPayment(currentlySelectedDebt.id, amount, paymentNoteString);
      setIsPaymentModalOpen(false);
      await fetchDebts(); // Refresh listings
    } catch (caughtError: unknown) {
      const errorDetails = caughtError as { response?: { data?: { error?: string } }; message?: string };
      
      let parsedMessage = t('debts.error_payment');
      if (errorDetails.response && errorDetails.response.data && errorDetails.response.data.error) {
        parsedMessage = errorDetails.response.data.error;
      } else if (errorDetails.message) {
        parsedMessage = errorDetails.message;
      }
      
      setActionErrorMessage(parsedMessage);
    } finally {
      setIsSubmittingForm(false);
    }
  };

  const handleEditSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    
    const amount = Number(editAmountString);
    if (!currentlySelectedDebt || isNaN(amount) || amount <= 0) {
      return;
    }
    
    setIsSubmittingForm(true);
    setActionErrorMessage(null);
    
    try {
      await updateDebt(currentlySelectedDebt.id, {
        amount: amount,
        direction: editDirection,
        description: editDescriptionString || null,
        due_date: editDueDateString || null,
        status: editStatus,
      });
      
      setIsEditModalOpen(false);
      await fetchDebts(); // Refresh listings
    } catch (caughtError: unknown) {
      const errorDetails = caughtError as { response?: { data?: { error?: string } }; message?: string };
      
      let parsedMessage = t('debts.error_update');
      if (errorDetails.response && errorDetails.response.data && errorDetails.response.data.error) {
        parsedMessage = errorDetails.response.data.error;
      } else if (errorDetails.message) {
        parsedMessage = errorDetails.message;
      }
      
      setActionErrorMessage(parsedMessage);
    } finally {
      setIsSubmittingForm(false);
    }
  };

  const handleAddSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    
    const amount = Number(addAmountString);
    const hasValidAmount = !isNaN(amount) && amount > 0;
    
    if (isCreatingNewContact) {
      if (!newContactName.trim()) {
        return;
      }
    } else {
      if (addContactId === '') {
        return;
      }
    }

    if (!hasValidAmount) {
      return;
    }
    
    setIsSubmittingForm(true);
    setActionErrorMessage(null);
    
    try {
      let contactIdToUse = addContactId;
      
      if (isCreatingNewContact) {
        const newContact = await createContact({ name: newContactName });
        contactIdToUse = newContact.id;
      }

      await createDebt({
        contact_id: contactIdToUse,
        direction: addDirection,
        amount: amount,
        currency: addCurrency,
        description: addDescriptionString || undefined,
        due_date: addDueDateString || undefined,
      });
      
      setIsAddModalOpen(false);
      setIsCreatingNewContact(false);
      setNewContactName('');
      await fetchDebts(); // Refresh listings
      await fetchContacts(); // Refresh contacts list
    } catch (caughtError: unknown) {
      const errorDetails = caughtError as { response?: { data?: { error?: string } }; message?: string };
      
      let parsedMessage = t('debts.error_create');
      if (errorDetails.response && errorDetails.response.data && errorDetails.response.data.error) {
        parsedMessage = errorDetails.response.data.error;
      } else if (errorDetails.message) {
        parsedMessage = errorDetails.message;
      }
      
      setActionErrorMessage(parsedMessage);
    } finally {
      setIsSubmittingForm(false);
    }
  };

  const handleDelete = async () => {
    if (!currentlySelectedDebt) {
      return;
    }
    
    const confirmMessage = t('debts.delete_confirm');
    const userConfirmed = window.confirm(confirmMessage);
    
    if (userConfirmed) {
      try {
        await deleteDebt(currentlySelectedDebt.id);
        handleRowMenuClose();
        await fetchDebts(); 
      } catch (err) {
        console.error('Failed to delete debt record', err);
      }
    }
  };

  // If loading screen is visible
  if (isLoadingData) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <CircularProgress sx={{ color: '#6366F1' }} />
      </Box>
    );
  }

  /**
   * Helper: Calculates current statistics from loaded debts
   * Returns { totalDebt, totalPaid, upcoming_due }
   */
  const calculateStats = () => {
    let totalDebtSum = 0;
    let totalPaidSum = 0;
    let totalUpcomingDueSum = 0;

    const sevenDaysFromNowLimit = new Date();
    sevenDaysFromNowLimit.setDate(sevenDaysFromNowLimit.getDate() + 7);
    const currentDate = new Date();

    debts.forEach((debt) => {
      // Aggregate paid sum from historical payments array
      const debtPayments = payments[debt.id] || [];
      
      let paymentsTally = 0;
      debtPayments.forEach((payment) => {
        paymentsTally = paymentsTally + payment.amount;
      });

      const isFullyPaid = debt.status === 'paid';
      
      // Determine unpaid reminder amount
      let paidAmt = paymentsTally;
      if (isFullyPaid) {
        paidAmt = debt.amount;
      }
      
      const unpaidDifference = debt.amount - paidAmt;
      let outstandingAmount = 0;
      if (unpaidDifference > 0) {
        outstandingAmount = unpaidDifference;
      }

      // Add to stats
      if (!isFullyPaid) {
        totalDebtSum = totalDebtSum + outstandingAmount;
      }
      totalPaidSum = totalPaidSum + paidAmt;

      // Filter upcoming payments due within the next 7 days
      if (debt.due_date && !isFullyPaid) {
        const dueDate = new Date(debt.due_date);
        
        const isWithinRange = dueDate <= sevenDaysFromNowLimit && dueDate >= currentDate;
        if (isWithinRange) {
          totalUpcomingDueSum = totalUpcomingDueSum + outstandingAmount;
        }
      }
    });

    return {
      totalDebt: totalDebtSum,
      totalPaid: totalPaidSum,
      upcoming_due: totalUpcomingDueSum,
    };
  };

  const statistics = calculateStats();

  // Filter list results depending on user search queries or drop down selections
  const filteredDebts = debts.filter((debt) => {
    const contact = contacts.find((item) => item.id === debt.contact_id);

    // Filter A: Search query checks name or description
    const debtDescription = debt.description || '';
    const contactName = contact ? contact.name : '';
    const matchesSearch =
      contactName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      debtDescription.toLowerCase().includes(searchQuery.toLowerCase());

    // Filter B: Contact dropdown selection
    let matchesContact = true;
    if (filterContactId !== 'all') {
      matchesContact = debt.contact_id === filterContactId;
    }

    // Filter C: Folders dropdown selection
    let matchesFolder = true;
    if (filterFolderId !== 'all') {
      const folderId = contact ? contact.folder_id : null;
      matchesFolder = folderId === filterFolderId;
    }

    return matchesSearch && matchesContact && matchesFolder;
  });

  const progressPercentage =
    statistics.totalDebt + statistics.totalPaid > 0
      ? (statistics.totalPaid / (statistics.totalDebt + statistics.totalPaid)) * 100
      : 0;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      {/* Page Title & Add Quick Action */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography
            variant="h4"
            sx={{ fontFamily: 'Manrope, sans-serif', fontWeight: 800, color: 'text.primary' }}
          >
            {t('debts.title')}
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {t('debts.subtitle')}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1.5 }}>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            sx={{ bgcolor: 'primary.main', color: 'primary.contrastText', fontWeight: 700, '&:hover': { bgcolor: 'primary.dark' } }}
            onClick={handleOpenAdd}
          >
            {t('debts.btn_add')}
          </Button>
        </Box>
      </Box>

      {/* Summary Stat Cards */}
      <Grid container spacing={3}>
        {/* Card 1: Total outstanding */}
        <Grid size={{ xs: 12, md: 4 }}>
          <Card sx={{ bgcolor: 'background.paper', p: 2 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
              <Box sx={{ bgcolor: 'rgba(99, 102, 241, 0.1)', p: 0.8, borderRadius: '8px', display: 'flex' }}>
                <TrendingUpIcon sx={{ color: 'primary.main' }} />
              </Box>
              <Typography variant="caption" sx={{ color: 'primary.main', fontWeight: 700 }}>
                {t('common.tjs')}
              </Typography>
            </Box>
            <Typography variant="caption" sx={{ color: 'text.secondary', textTransform: 'uppercase', fontWeight: 600 }}>
              {t('debts.total_debt')}
            </Typography>
            <Typography variant="h3" sx={{ fontFamily: 'Manrope, sans-serif', fontWeight: 800, mt: 0.5, color: 'text.primary' }}>
              {statistics.totalDebt.toLocaleString('ru-RU', { minimumFractionDigits: 2 })}
            </Typography>
          </Card>
        </Grid>

        {/* Card 2: Upcoming due payments */}
        <Grid size={{ xs: 12, md: 4 }}>
          <Card sx={{ bgcolor: 'background.paper', p: 2 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
              <Box sx={{ bgcolor: 'rgba(255, 179, 173, 0.1)', p: 0.8, borderRadius: '8px', display: 'flex' }}>
                <CalendarIcon sx={{ color: 'error.main' }} />
              </Box>
              <Typography variant="caption" sx={{ color: 'error.main', fontWeight: 700 }}>
                {t('debts.upcoming_due_badge')}
              </Typography>
            </Box>
            <Typography variant="caption" sx={{ color: 'text.secondary', textTransform: 'uppercase', fontWeight: 600 }}>
              {t('debts.upcoming_due')}
            </Typography>
            <Typography variant="h3" sx={{ fontFamily: 'Manrope, sans-serif', fontWeight: 800, mt: 0.5, color: 'text.primary' }}>
              {statistics.upcoming_due.toLocaleString('ru-RU', { minimumFractionDigits: 2 })}
            </Typography>
          </Card>
        </Grid>

        {/* Card 3: Total Repaid Progress */}
        <Grid size={{ xs: 12, md: 4 }}>
          <Card sx={{ bgcolor: 'background.paper', p: 2 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
              <Box sx={{ bgcolor: 'rgba(74, 225, 118, 0.1)', p: 0.8, borderRadius: '8px', display: 'flex' }}>
                <VerifiedIcon sx={{ color: 'secondary.main' }} />
              </Box>
              <Typography variant="caption" sx={{ color: 'secondary.main', fontWeight: 700 }}>
                {t('debts.repaid_badge')}
              </Typography>
            </Box>
            <Typography variant="caption" sx={{ color: 'text.secondary', textTransform: 'uppercase', fontWeight: 600 }}>
              {t('debts.repaid_total')}
            </Typography>
            <Typography variant="h3" sx={{ fontFamily: 'Manrope, sans-serif', fontWeight: 800, mt: 0.5, mb: 1, color: 'text.primary' }}>
              {statistics.totalPaid.toLocaleString('ru-RU', { minimumFractionDigits: 2 })}
            </Typography>
            <LinearProgress
              variant="determinate"
              value={progressPercentage}
              sx={{
                height: 4,
                bgcolor: 'rgba(74, 225, 118, 0.1)',
                '& .MuiLinearProgress-bar': { bgcolor: 'secondary.main' },
              }}
            />
          </Card>
        </Grid>
      </Grid>

      {/* Search and Filters Controls */}
      <Card sx={{ bgcolor: 'background.paper', p: 2, borderRadius: '16px' }}>
        <Grid container spacing={2} sx={{ alignItems: 'center' }}>
          <Grid size={{ xs: 12, md: 5 }}>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(0, 0, 0, 0.2)' : 'rgba(0, 0, 0, 0.03)',
                borderRadius: '8px',
                px: 1.5,
                py: 0.5,
              }}
            >
              <SearchIcon sx={{ color: 'text.secondary', opacity: 0.5, mr: 1 }} />
              <TextField
                variant="standard"
                placeholder={t('debts.search_placeholder')}
                fullWidth
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                slotProps={{ input: { disableUnderline: true } }}
                sx={{ input: { color: 'text.primary', fontSize: '14px' } }}
              />
            </Box>
          </Grid>
          <Grid size={{ xs: 6, md: 3 }}>
            <FormControl fullWidth size="small">
              <InputLabel sx={{ color: 'text.secondary' }}>{t('debts.filter_contact')}</InputLabel>
              <Select
                value={filterContactId}
                onChange={(event) => setFilterContactId(event.target.value)}
                label={t('debts.filter_contact')}
                sx={{
                  bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(0, 0, 0, 0.2)' : 'background.default',
                  color: 'text.primary',
                  '& .MuiOutlinedInput-notchedOutline': { borderColor: 'divider' },
                }}
              >
                <MenuItem value="all">{t('debts.filter_contact_all')}</MenuItem>
                {contacts.map((contact) => (
                  <MenuItem key={contact.id} value={contact.id}>
                    {contact.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid size={{ xs: 6, md: 3 }}>
            <FormControl fullWidth size="small">
              <InputLabel sx={{ color: 'text.secondary' }}>{t('debts.filter_folder')}</InputLabel>
              <Select
                value={filterFolderId}
                onChange={(event) => setFilterFolderId(event.target.value)}
                label={t('debts.filter_folder')}
                sx={{
                  bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(0, 0, 0, 0.2)' : 'background.default',
                  color: 'text.primary',
                  '& .MuiOutlinedInput-notchedOutline': { borderColor: 'divider' },
                }}
              >
                <MenuItem value="all">{t('debts.filter_folder_all')}</MenuItem>
                {folders.map((folder) => (
                  <MenuItem key={folder.id} value={folder.id}>
                    {folder.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid size={{ xs: 12, md: 1 }} sx={{ display: 'flex', justifyContent: 'center' }}>
            <IconButton sx={{ bgcolor: 'action.hover', color: 'text.primary', p: 1, borderRadius: '8px' }}>
              <TuneIcon />
            </IconButton>
          </Grid>
        </Grid>
      </Card>

      {/* Debts Table view */}
      <TableContainer component={Paper} sx={{ bgcolor: 'background.paper', borderRadius: '16px', border: '1px solid', borderColor: 'divider', overflow: 'hidden' }}>
        <Table>
          <TableHead>
            <TableRow sx={{ borderBottom: '1px solid', borderColor: 'divider' }}>
              <TableCell sx={{ color: 'text.secondary', opacity: 0.6, fontWeight: 700, fontSize: '11px', textTransform: 'uppercase' }}>{t('debts.table_contact')}</TableCell>
              <TableCell sx={{ color: 'text.secondary', opacity: 0.6, fontWeight: 700, fontSize: '11px', textTransform: 'uppercase' }}>{t('debts.table_amount')}</TableCell>
              <TableCell sx={{ color: 'text.secondary', opacity: 0.6, fontWeight: 700, fontSize: '11px', textTransform: 'uppercase' }}>{t('debts.table_progress')}</TableCell>
              <TableCell sx={{ color: 'text.secondary', opacity: 0.6, fontWeight: 700, fontSize: '11px', textTransform: 'uppercase' }}>{t('debts.table_due')}</TableCell>
              <TableCell align="right" />
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredDebts.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} align="center" sx={{ py: 6, color: 'text.secondary', opacity: 0.5 }}>
                  {t('common.not_found')}
                </TableCell>
              </TableRow>
            ) : (
              filteredDebts.map((debt) => {
                const contact = contacts.find((item) => item.id === debt.contact_id);
                const folder = folders.find((item) => item.id === contact?.folder_id);

                // Fetch total payment sum logged for progress indicators
                const debtPayments = payments[debt.id] || [];
                
                let paidAmt = 0;
                debtPayments.forEach((payment) => {
                  paidAmt = paidAmt + payment.amount;
                });
                
                const isFullyPaid = debt.status === 'paid';
                let calculatedProgress = 0;
                if (isFullyPaid) {
                  calculatedProgress = 100;
                } else {
                  calculatedProgress = Math.min(100, Math.round((paidAmt / debt.amount) * 100));
                }

                // Render dynamic text properties
                const isReceivable = debt.direction === 'they_owe_me';
                const currencyColor = isReceivable ? 'secondary.main' : 'error.main';
                const folderLabelText = folder ? folder.name : t('common.general');
                const directionLabelText = isReceivable ? t('common.lent') : t('common.borrowed');
                
                const initialsText = contact?.name
                  ? contact.name.substring(0, 2).toUpperCase()
                  : t('debts.table_contact').substring(0, 1);

                return (
                  <TableRow key={debt.id} hover sx={{ '&:hover': { bgcolor: 'action.hover' }, borderBottom: '1px solid', borderColor: 'divider' }}>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Avatar sx={{ bgcolor: isReceivable ? 'rgba(74, 225, 118, 0.1)' : 'rgba(255, 84, 81, 0.1)', color: currencyColor, fontWeight: 700, fontSize: '12px' }}>
                          {initialsText}
                        </Avatar>
                        <Box>
                          <Typography sx={{ color: 'text.primary', fontWeight: 600, fontSize: '14px' }}>{contact?.name || t('common.not_found')}</Typography>
                          <Typography sx={{ color: 'text.secondary', opacity: 0.6, fontSize: '11px' }}>
                            {folderLabelText} • {directionLabelText}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Typography sx={{ fontFamily: 'Manrope, sans-serif', fontWeight: 700, color: currencyColor, fontSize: '15px' }}>
                        {debt.amount.toLocaleString('ru-RU')} {debt.currency}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Box sx={{ width: 180 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                          <Typography sx={{ fontSize: '10px', color: 'text.secondary' }}>{t('debts.repaid_badge')}: {paidAmt.toLocaleString('ru-RU')}</Typography>
                          <Typography sx={{ fontSize: '10px', color: calculatedProgress === 100 ? 'secondary.main' : 'text.secondary', fontWeight: 700 }}>{calculatedProgress}%</Typography>
                        </Box>
                        <LinearProgress
                          variant="determinate"
                          value={calculatedProgress}
                          sx={{
                            height: 4,
                            bgcolor: 'divider',
                            borderRadius: '2px',
                            '& .MuiLinearProgress-bar': { bgcolor: calculatedProgress === 100 ? 'secondary.main' : 'primary.main' },
                          }}
                        />
                      </Box>
                    </TableCell>
                    <TableCell>
                      {isFullyPaid ? (
                        <Chip label={t('debts.repaid_badge')} size="small" sx={{ bgcolor: 'rgba(74, 225, 118, 0.1)', color: 'secondary.main', fontWeight: 700, fontSize: '11px' }} />
                      ) : debt.due_date ? (
                        (() => {
                          const isOverdue = new Date(debt.due_date) < new Date();
                          const chipBgColor = isOverdue ? 'rgba(255, 84, 81, 0.1)' : 'action.hover';
                          const chipTextColor = isOverdue ? 'error.main' : 'text.secondary';
                          const chipFontWeight = isOverdue ? 700 : 500;

                          return (
                            <Chip
                              label={new Date(debt.due_date).toLocaleDateString('ru-RU')}
                              size="small"
                              sx={{
                                bgcolor: chipBgColor,
                                color: chipTextColor,
                                fontWeight: chipFontWeight,
                                fontSize: '11px',
                              }}
                            />
                          );
                        })()
                      ) : (
                        <Typography sx={{ color: 'text.secondary', opacity: 0.5, fontSize: '12px' }}>{t('debts.no_due')}</Typography>
                      )}
                    </TableCell>
                    <TableCell align="right">
                      <IconButton onClick={(event) => handleRowMenuOpen(event, debt)} sx={{ color: 'text.secondary' }}>
                        <MoreVertIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Row context action menu popover */}
      <Menu
        anchorEl={rowMenuAnchorElement}
        open={rowMenuAnchorElement !== null}
        onClose={handleRowMenuClose}
        slotProps={{
          paper: {
            sx: {
              bgcolor: 'background.paper',
              border: '1px solid',
              borderColor: 'divider',
              backgroundImage: 'none',
            },
          },
        }}
      >
        <MuiMenuItem onClick={handleOpenAddPayment} sx={{ color: 'text.primary' }}>{t('debts.menu_pay')}</MuiMenuItem>
        <MuiMenuItem onClick={handleOpenViewPayments} sx={{ color: 'text.primary' }}>{t('debts.menu_history')}</MuiMenuItem>
        <MuiMenuItem onClick={handleOpenEdit} sx={{ color: 'text.primary' }}>{t('common.edit')}</MuiMenuItem>
        <Divider sx={{ borderColor: 'divider' }} />
        <MuiMenuItem onClick={handleDelete} sx={{ color: 'error.main' }}>{t('common.delete')}</MuiMenuItem>
      </Menu>

      {/* DIALOG 1: ADD PAYMENT */}
      <Dialog open={isPaymentModalOpen} onClose={() => setIsPaymentModalOpen(false)} fullWidth maxWidth="xs">
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6" sx={{ fontFamily: 'Manrope, sans-serif', fontWeight: 700 }}>
            {t('debts.modal_pay_title')}
          </Typography>
          <IconButton onClick={() => setIsPaymentModalOpen(false)} sx={{ color: 'text.secondary' }}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <Box component="form" onSubmit={handleAddPaymentSubmit}>
          <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: 1 }}>
            {actionErrorMessage && <Alert severity="error">{actionErrorMessage}</Alert>}
            <TextField
              label={t('debts.modal_pay_amount')}
              type="number"
              required
              fullWidth
              value={paymentAmountString}
              onChange={(event) => setPaymentAmountString(event.target.value)}
              sx={{ '& .MuiOutlinedInput-root': { bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(0, 0, 0, 0.2)' : 'background.default' } }}
            />
            <TextField
              label={t('debts.modal_pay_note')}
              fullWidth
              value={paymentNoteString}
              onChange={(event) => setPaymentNoteString(event.target.value)}
              sx={{ '& .MuiOutlinedInput-root': { bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(0, 0, 0, 0.2)' : 'background.default' } }}
            />
          </DialogContent>
          <DialogActions sx={{ p: 3 }}>
            <Button onClick={() => setIsPaymentModalOpen(false)} sx={{ color: 'text.secondary' }}>{t('common.cancel')}</Button>
            <Button type="submit" variant="contained" disabled={isSubmittingForm} sx={{ bgcolor: 'primary.main', color: 'primary.contrastText', '&:hover': { bgcolor: 'primary.dark' } }}>
              {isSubmittingForm ? <CircularProgress size={20} /> : t('common.save')}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      {/* DIALOG 2: VIEW PAYMENTS HISTORY */}
      <Dialog open={isHistoryModalOpen} onClose={() => setIsHistoryModalOpen(false)} fullWidth maxWidth="xs">
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6" sx={{ fontFamily: 'Manrope, sans-serif', fontWeight: 700 }}>
            {t('debts.modal_history_title')}
          </Typography>
          <IconButton onClick={() => setIsHistoryModalOpen(false)} sx={{ color: 'text.secondary' }}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ pt: 1 }}>
          {isLoadingPaymentsHistory ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}><CircularProgress /></Box>
          ) : paymentsHistoryList.length === 0 ? (
            <Typography variant="body2" sx={{ textAlign: 'center', py: 4, color: 'text.secondary', opacity: 0.6 }}>
              {t('debts.modal_history_empty')}
            </Typography>
          ) : (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {paymentsHistoryList.map((payment) => {
                const noteLabel = payment.note || t('debts.modal_history_default_note');
                
                return (
                  <Box key={payment.id} sx={{ p: 2, bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(0, 0, 0, 0.2)' : 'background.default', borderRadius: '12px', border: '1px solid', borderColor: 'divider', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Box>
                      <Typography sx={{ fontSize: '13px', fontWeight: 600, color: 'text.primary' }}>
                        {noteLabel}
                      </Typography>
                      <Typography sx={{ fontSize: '11px', color: 'text.secondary', opacity: 0.6, mt: 0.5 }}>
                        {new Date(payment.paid_at).toLocaleString('ru-RU')}
                      </Typography>
                    </Box>
                    <Typography sx={{ fontFamily: 'Manrope, sans-serif', fontWeight: 700, color: 'secondary.main' }}>
                      +{payment.amount.toLocaleString('ru-RU')}
                    </Typography>
                  </Box>
                );
              })}
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2 }}><Button onClick={() => setIsHistoryModalOpen(false)} sx={{ color: 'primary.main' }}>{t('common.close')}</Button></DialogActions>
      </Dialog>

      {/* DIALOG 3: EDIT DEBT DETAILS */}
      <Dialog open={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} fullWidth maxWidth="xs">
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6" sx={{ fontFamily: 'Manrope, sans-serif', fontWeight: 700 }}>
            {t('debts.modal_edit_title')}
          </Typography>
          <IconButton onClick={() => setIsEditModalOpen(false)} sx={{ color: 'text.secondary' }}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <Box component="form" onSubmit={handleEditSubmit}>
          <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            {actionErrorMessage && <Alert severity="error">{actionErrorMessage}</Alert>}
            <TextField
              label={t('debts.modal_edit_amount')}
              type="number"
              required
              fullWidth
              value={editAmountString}
              onChange={(event) => setEditAmountString(event.target.value)}
              sx={{ '& .MuiOutlinedInput-root': { bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(0, 0, 0, 0.2)' : 'background.default' } }}
            />
            <FormControl fullWidth size="small">
              <InputLabel sx={{ color: 'text.secondary' }}>{t('debts.modal_edit_direction')}</InputLabel>
              <Select value={editDirection} onChange={(event) => setEditDirection(event.target.value as 'they_owe_me' | 'i_owe_them')} label={t('debts.modal_edit_direction')}>
                <MenuItem value="they_owe_me">{t('dashboard.form_direction_lent')}</MenuItem>
                <MenuItem value="i_owe_them">{t('dashboard.form_direction_borrowed')}</MenuItem>
              </Select>
            </FormControl>
            <TextField
              label={t('debts.modal_edit_desc')}
              fullWidth
              multiline
              rows={2}
              value={editDescriptionString}
              onChange={(event) => setEditDescriptionString(event.target.value)}
              sx={{ '& .MuiOutlinedInput-root': { bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(0, 0, 0, 0.2)' : 'background.default' } }}
            />
            <TextField
              label={t('debts.modal_edit_due')}
              type="date"
              fullWidth
              value={editDueDateString}
              onChange={(event) => setEditDueDateString(event.target.value)}
              slotProps={{ inputLabel: { shrink: true } }}
              sx={{ '& .MuiOutlinedInput-root': { bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(0, 0, 0, 0.2)' : 'background.default' } }}
            />
            <FormControl fullWidth size="small">
              <InputLabel sx={{ color: 'text.secondary' }}>{t('debts.modal_edit_status')}</InputLabel>
              <Select value={editStatus} onChange={(event) => setEditStatus(event.target.value as 'pending' | 'partial' | 'paid')} label={t('debts.modal_edit_status')}>
                <MenuItem value="pending">{t('debts.status_pending')}</MenuItem>
                <MenuItem value="partial">{t('debts.status_partial')}</MenuItem>
                <MenuItem value="paid">{t('debts.status_paid')}</MenuItem>
              </Select>
            </FormControl>
          </DialogContent>
          <DialogActions sx={{ p: 3 }}>
            <Button onClick={() => setIsEditModalOpen(false)} sx={{ color: 'text.secondary' }}>{t('common.cancel')}</Button>
            <Button type="submit" variant="contained" disabled={isSubmittingForm} sx={{ bgcolor: 'primary.main', color: 'primary.contrastText', '&:hover': { bgcolor: 'primary.dark' } }}>
              {isSubmittingForm ? <CircularProgress size={20} /> : t('common.save')}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      {/* DIALOG 4: ADD DEBT */}
      <Dialog open={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} fullWidth maxWidth="xs">
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6" sx={{ fontFamily: 'Manrope, sans-serif', fontWeight: 700 }}>
            {t('debts.modal_add_title')}
          </Typography>
          <IconButton onClick={() => setIsAddModalOpen(false)} sx={{ color: 'text.secondary' }}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <Box component="form" onSubmit={handleAddSubmit}>
          <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            {actionErrorMessage && <Alert severity="error">{actionErrorMessage}</Alert>}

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
                      bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(0, 0, 0, 0.2)' : 'background.default',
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
                    value={addContactId}
                    onChange={(event) => setAddContactId(event.target.value)}
                    label={t('debts.filter_contact')}
                    required
                    sx={{
                      bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(0, 0, 0, 0.2)' : 'background.default',
                      color: 'text.primary',
                      '& .MuiOutlinedInput-notchedOutline': { borderColor: 'divider' },
                    }}
                  >
                    {contacts.map((contact) => (
                      <MenuItem key={contact.id} value={contact.id}>
                        {contact.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              )}
              <IconButton
                onClick={() => {
                  setIsCreatingNewContact(!isCreatingNewContact);
                  // Reset whichever field is not active
                  if (!isCreatingNewContact) {
                    setAddContactId('');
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

            <FormControl fullWidth size="small">
              <InputLabel sx={{ color: 'text.secondary' }}>{t('debts.modal_edit_direction')}</InputLabel>
              <Select value={addDirection} onChange={(event) => setAddDirection(event.target.value as 'they_owe_me' | 'i_owe_them')} label={t('debts.modal_edit_direction')} required>
                <MenuItem value="they_owe_me">{t('dashboard.form_direction_lent')}</MenuItem>
                <MenuItem value="i_owe_them">{t('dashboard.form_direction_borrowed')}</MenuItem>
              </Select>
            </FormControl>

            <TextField
              label={t('debts.modal_edit_amount')}
              type="number"
              required
              fullWidth
              value={addAmountString}
              onChange={(event) => setAddAmountString(event.target.value)}
              sx={{ '& .MuiOutlinedInput-root': { bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(0, 0, 0, 0.2)' : 'background.default' } }}
            />

            <FormControl fullWidth size="small">
              <InputLabel sx={{ color: 'text.secondary' }}>{t('debts.modal_add_currency')}</InputLabel>
              <Select value={addCurrency} onChange={(event) => setAddCurrency(event.target.value)} label={t('debts.modal_add_currency')} required>
                <MenuItem value="TJS">{t('common.currency_somoni')}</MenuItem>
                <MenuItem value="USD">{t('common.currency_usd')}</MenuItem>
                <MenuItem value="RUB">{t('common.currency_rub')}</MenuItem>
              </Select>
            </FormControl>

            <TextField
              label={t('debts.modal_edit_desc')}
              fullWidth
              multiline
              rows={2}
              value={addDescriptionString}
              onChange={(event) => setAddDescriptionString(event.target.value)}
              sx={{ '& .MuiOutlinedInput-root': { bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(0, 0, 0, 0.2)' : 'background.default' } }}
            />

            <TextField
              label={t('debts.modal_edit_due')}
              type="date"
              fullWidth
              value={addDueDateString}
              onChange={(event) => setAddDueDateString(event.target.value)}
              slotProps={{ inputLabel: { shrink: true } }}
              sx={{ '& .MuiOutlinedInput-root': { bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(0, 0, 0, 0.2)' : 'background.default' } }}
            />
          </DialogContent>
          <DialogActions sx={{ p: 3 }}>
            <Button onClick={() => setIsAddModalOpen(false)} sx={{ color: 'text.secondary' }}>{t('common.cancel')}</Button>
            <Button type="submit" variant="contained" disabled={isSubmittingForm} sx={{ bgcolor: 'primary.main', color: 'primary.contrastText', '&:hover': { bgcolor: 'primary.dark' } }}>
              {isSubmittingForm ? <CircularProgress size={20} /> : t('common.save')}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>
    </Box>
  );
};

export default DebtsPage;

