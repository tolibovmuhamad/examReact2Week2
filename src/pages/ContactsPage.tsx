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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
  Alert,
  Avatar,
  Divider,
} from '@mui/material';
import {
  Group as GroupIcon,
  TrendingUp as TrendingUpIcon,
  Warning as WarningIcon,
  Search as SearchIcon,
  FilterList as FilterListIcon,
  Download as DownloadIcon,
  MoreVert as MoreVertIcon,
  PersonAdd as PersonAddIcon,
  Close as CloseIcon,
} from '@mui/icons-material';
import { useContactStore, useFolderStore, useDebtStore } from '../store';
import type { Contact } from '../store';

const ContactsPage: React.FC = () => {
  const { t } = useTranslation();
  const { contacts, fetchContacts, createContact, updateContact, deleteContact } = useContactStore();
  const { folders, fetchFolders } = useFolderStore();
  const { debts, fetchDebts, payments: debtPaymentsMap } = useDebtStore();

  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Dropdown actions menu
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);

  // Modal Dialogs state
  const [openAddModal, setOpenAddModal] = useState(false);
  const [openEditModal, setOpenEditModal] = useState(false);

  // Form inputs
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [note, setNote] = useState('');
  const [folderId, setFolderId] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    const initData = async () => {
      setLoading(true);
      try {
        await Promise.all([fetchContacts(), fetchFolders(), fetchDebts()]);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    initData();
  }, [fetchContacts, fetchFolders, fetchDebts]);

  const handleMenuClick = (event: React.MouseEvent<HTMLButtonElement>, contact: Contact) => {
    setAnchorEl(event.currentTarget);
    setSelectedContact(contact);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleOpenAdd = () => {
    setName('');
    setPhone('');
    setEmail('');
    setNote('');
    setFolderId('');
    setActionError(null);
    setOpenAddModal(true);
  };

  const handleOpenEdit = () => {
    if (!selectedContact) return;
    setName(selectedContact.name);
    setPhone(selectedContact.phone || '');
    setEmail(selectedContact.email || '');
    setNote(selectedContact.note || '');
    setFolderId(selectedContact.folder_id || '');
    setActionError(null);
    setOpenEditModal(true);
    handleMenuClose();
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSubmitting(true);
    setActionError(null);
    try {
      await createContact({
        name,
        phone: phone || undefined,
        email: email || undefined,
        note: note || undefined,
        folder_id: folderId || null,
      });
      setOpenAddModal(false);
    } catch (err: unknown) {
      const error = err as { response?: { data?: { error?: string } }; message?: string };
      setActionError(error.response?.data?.error || error.message || t('contacts.error_create'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedContact || !name.trim()) return;
    setSubmitting(true);
    setActionError(null);
    try {
      await updateContact(selectedContact.id, {
        name,
        phone: phone || undefined,
        email: email || undefined,
        note: note || undefined,
        folder_id: folderId || null,
      });
      setOpenEditModal(false);
    } catch (err: unknown) {
      const error = err as { response?: { data?: { error?: string } }; message?: string };
      setActionError(error.response?.data?.error || error.message || t('contacts.error_update'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedContact) return;
    if (
      window.confirm(
        t('contacts.delete_confirm', { name: selectedContact.name })
      )
    ) {
      try {
        await deleteContact(selectedContact.id);
        handleMenuClose();
      } catch (err) {
        console.error(err);
      }
    }
  };

  // Calculate contact balance dynamically
  const getContactBalance = (contactId: string) => {
    const contactDebts = debts.filter((d) => d.contact_id === contactId);
    let balance = 0;
    contactDebts.forEach((d) => {
      // Calculate paid sum from payments
      const payments = debtPaymentsMap[d.id] || [];
      const paidAmt = payments.reduce((sum, p) => sum + p.amount, 0);
      const unpaidAmt = Math.max(0, d.amount - (d.status === 'paid' ? d.amount : paidAmt));

      if (d.status !== 'paid') {
        if (d.direction === 'they_owe_me') {
          balance += unpaidAmt;
        } else {
          balance -= unpaidAmt;
        }
      }
    });
    return balance;
  };

  // Filter contacts by search query
  const filteredContacts = contacts.filter((c) => {
    const matchesSearch =
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      (c.phone || '').includes(search) ||
      (c.note || '').toLowerCase().includes(search.toLowerCase());
    return matchesSearch;
  });

  // Calculate aggregated top page stats
  const getContactsStats = () => {
    let totalLent = 0;
    let totalBorrowed = 0;

    contacts.forEach((c) => {
      const bal = getContactBalance(c.id);
      if (bal > 0) {
        totalLent += bal;
      } else {
        totalBorrowed += Math.abs(bal);
      }
    });

    return { totalLent, totalBorrowed };
  };

  const stats = getContactsStats();

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <CircularProgress sx={{ color: '#6366F1' }} />
      </Box>
    );
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      {/* Page Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography
            variant="h4"
            sx={{ fontFamily: 'Manrope, sans-serif', fontWeight: 800, color: 'text.primary' }}
          >
            {t('contacts.title')}
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
            {t('contacts.subtitle')}
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<PersonAddIcon />}
          sx={{ bgcolor: 'primary.main', color: 'primary.contrastText', fontWeight: 700, '&:hover': { bgcolor: 'primary.dark' } }}
          onClick={handleOpenAdd}
        >
          {t('contacts.btn_add')}
        </Button>
      </Box>

      {/* Stats Bento Bar */}
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 4 }}>
          <Card sx={{ bgcolor: 'background.paper', p: 2, display: 'flex', alignItems: 'center', gap: 2 }}>
            <Box sx={{ width: 48, height: 48, borderRadius: '12px', bgcolor: 'rgba(74, 225, 118, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <GroupIcon sx={{ color: 'secondary.main' }} />
            </Box>
            <Box>
              <Typography variant="caption" sx={{ color: 'text.secondary', textTransform: 'uppercase', fontWeight: 600 }}>
                {t('contacts.stat_total')}
              </Typography>
              <Typography variant="h5" sx={{ fontFamily: 'Manrope, sans-serif', fontWeight: 800, mt: 0.2, color: 'text.primary' }}>
                {contacts.length}
              </Typography>
            </Box>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <Card sx={{ bgcolor: 'background.paper', p: 2, display: 'flex', alignItems: 'center', gap: 2 }}>
            <Box sx={{ width: 48, height: 48, borderRadius: '12px', bgcolor: 'rgba(99, 102, 241, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <TrendingUpIcon sx={{ color: 'primary.main' }} />
            </Box>
            <Box>
              <Typography variant="caption" sx={{ color: 'text.secondary', textTransform: 'uppercase', fontWeight: 600 }}>
                {t('contacts.stat_receive')}
              </Typography>
              <Typography variant="h5" sx={{ fontFamily: 'Manrope, sans-serif', fontWeight: 800, mt: 0.2, color: 'secondary.main' }}>
                {stats.totalLent.toLocaleString('ru-RU')} TJS
              </Typography>
            </Box>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <Card sx={{ bgcolor: 'background.paper', p: 2, display: 'flex', alignItems: 'center', gap: 2 }}>
            <Box sx={{ width: 48, height: 48, borderRadius: '12px', bgcolor: 'rgba(255, 179, 173, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <WarningIcon sx={{ color: 'error.main' }} />
            </Box>
            <Box>
              <Typography variant="caption" sx={{ color: 'text.secondary', textTransform: 'uppercase', fontWeight: 600 }}>
                {t('contacts.stat_pay')}
              </Typography>
              <Typography variant="h5" sx={{ fontFamily: 'Manrope, sans-serif', fontWeight: 800, mt: 0.2, color: 'error.main' }}>
                {stats.totalBorrowed.toLocaleString('ru-RU')} TJS
              </Typography>
            </Box>
          </Card>
        </Grid>
      </Grid>

      {/* Search & Filters */}
      <Card sx={{ bgcolor: 'background.paper', p: 2, borderRadius: '16px' }}>
        <Grid container spacing={2} sx={{ alignItems: 'center' }}>
          <Grid size={{ xs: 12, md: 8 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(0, 0, 0, 0.2)' : 'rgba(0, 0, 0, 0.03)', borderRadius: '8px', px: 1.5, py: 0.5 }}>
              <SearchIcon sx={{ color: 'text.secondary', opacity: 0.5, mr: 1 }} />
              <TextField
                variant="standard"
                placeholder={t('contacts.search_placeholder')}
                fullWidth
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                slotProps={{ input: { disableUnderline: true } }}
                sx={{ input: { color: 'text.primary', fontSize: '14px' } }}
              />
            </Box>
          </Grid>
          <Grid size={{ xs: 6, md: 2 }}>
            <Button fullWidth startIcon={<FilterListIcon />} sx={{ bgcolor: 'action.hover', color: 'text.primary', py: 1 }}>
              {t('contacts.filters')}
            </Button>
          </Grid>
          <Grid size={{ xs: 6, md: 2 }}>
            <Button fullWidth startIcon={<DownloadIcon />} sx={{ bgcolor: 'action.hover', color: 'text.primary', py: 1 }}>
              {t('contacts.export')}
            </Button>
          </Grid>
        </Grid>
      </Card>

      {/* Contacts Data Table */}
      <TableContainer component={Paper} sx={{ bgcolor: 'background.paper', borderRadius: '16px', border: '1px solid', borderColor: 'divider', overflow: 'hidden' }}>
        <Table>
          <TableHead>
            <TableRow sx={{ borderBottom: '1px solid', borderColor: 'divider' }}>
              <TableCell sx={{ color: 'text.secondary', opacity: 0.6, fontWeight: 700, fontSize: '11px', textTransform: 'uppercase' }}>{t('contacts.table_name')}</TableCell>
              <TableCell sx={{ color: 'text.secondary', opacity: 0.6, fontWeight: 700, fontSize: '11px', textTransform: 'uppercase' }}>{t('contacts.table_phone')}</TableCell>
              <TableCell sx={{ color: 'text.secondary', opacity: 0.6, fontWeight: 700, fontSize: '11px', textTransform: 'uppercase' }}>{t('contacts.table_balance')}</TableCell>
              <TableCell sx={{ color: 'text.secondary', opacity: 0.6, fontWeight: 700, fontSize: '11px', textTransform: 'uppercase' }}>{t('contacts.table_notes')}</TableCell>
              <TableCell align="right" />
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredContacts.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} align="center" sx={{ py: 6, color: 'text.secondary', opacity: 0.5 }}>
                  {t('contacts.no_contacts')}
                </TableCell>
              </TableRow>
            ) : (
              filteredContacts.map((c) => {
                const bal = getContactBalance(c.id);
                return (
                  <TableRow key={c.id} hover sx={{ '&:hover': { bgcolor: 'action.hover' }, borderBottom: '1px solid', borderColor: 'divider' }}>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Avatar sx={{ bgcolor: 'rgba(99, 102, 241, 0.1)', color: 'primary.main', fontWeight: 700, fontSize: '12px' }}>
                          {c.name.substring(0, 2).toUpperCase()}
                        </Avatar>
                        <Typography sx={{ color: 'text.primary', fontWeight: 600, fontSize: '14px' }}>
                          {c.name}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell sx={{ color: 'text.secondary', fontSize: '14px' }}>
                      {c.phone || '—'}
                    </TableCell>
                    <TableCell sx={{ fontFamily: 'Manrope, sans-serif', fontWeight: 700, fontSize: '14px' }}>
                      {bal > 0 ? (
                        <Typography component="span" sx={{ color: 'secondary.main', fontWeight: 700 }}>
                          +{bal.toLocaleString('ru-RU')} TJS
                        </Typography>
                      ) : bal < 0 ? (
                        <Typography component="span" sx={{ color: 'error.main', fontWeight: 700 }}>
                          {bal.toLocaleString('ru-RU')} TJS
                        </Typography>
                      ) : (
                        <Typography component="span" sx={{ color: 'text.secondary', opacity: 0.6 }}>
                          0.00 TJS
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell sx={{ color: 'text.secondary', fontSize: '13px', maxWidth: 240, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {c.note || '—'}
                    </TableCell>
                    <TableCell align="right">
                      <IconButton onClick={(e) => handleMenuClick(e, c)} sx={{ color: 'text.secondary' }}>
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

      {/* Row context menu */}
      <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleMenuClose} slotProps={{ paper: { sx: { bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider', backgroundImage: 'none' } } }}>
        <MuiMenuItem onClick={handleOpenEdit} sx={{ color: 'text.primary' }}>{t('common.edit')}</MuiMenuItem>
        <Divider sx={{ borderColor: 'divider' }} />
        <MuiMenuItem onClick={handleDelete} sx={{ color: 'error.main' }}>{t('common.delete')}</MuiMenuItem>
      </Menu>

      {/* DIALOG 1: ADD CONTACT */}
      <Dialog open={openAddModal} onClose={() => setOpenAddModal(false)} fullWidth maxWidth="xs">
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6" sx={{ fontFamily: 'Manrope, sans-serif', fontWeight: 700 }}>
            {t('contacts.modal_add_title')}
          </Typography>
          <IconButton onClick={() => setOpenAddModal(false)} sx={{ color: 'text.secondary' }}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <Box component="form" onSubmit={handleAddSubmit}>
          <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: 1 }}>
            {actionError && <Alert severity="error">{actionError}</Alert>}
            <TextField
              label={t('contacts.modal_add_name')}
              required
              fullWidth
              value={name}
              onChange={(e) => setName(e.target.value)}
              sx={{ '& .MuiOutlinedInput-root': { bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(0, 0, 0, 0.2)' : 'background.default' } }}
            />
            <TextField
              label={t('contacts.modal_add_phone')}
              fullWidth
              placeholder="+992 93 555 1234"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              sx={{ '& .MuiOutlinedInput-root': { bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(0, 0, 0, 0.2)' : 'background.default' } }}
            />
            <TextField
              label="Email"
              type="email"
              fullWidth
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              sx={{ '& .MuiOutlinedInput-root': { bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(0, 0, 0, 0.2)' : 'background.default' } }}
            />
            <TextField
              label={t('contacts.modal_add_notes')}
              fullWidth
              multiline
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              sx={{ '& .MuiOutlinedInput-root': { bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(0, 0, 0, 0.2)' : 'background.default' } }}
            />
            <FormControl fullWidth size="small">
              <InputLabel sx={{ color: 'text.secondary' }}>{t('contacts.modal_add_folder')}</InputLabel>
              <Select value={folderId} onChange={(e) => setFolderId(e.target.value)} label={t('contacts.modal_add_folder')}>
                <MenuItem value="">{t('contacts.modal_add_no_folder')}</MenuItem>
                {folders.map((f) => (
                  <MenuItem key={f.id} value={f.id}>
                    {f.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </DialogContent>
          <DialogActions sx={{ p: 3 }}>
            <Button onClick={() => setOpenAddModal(false)} sx={{ color: 'text.secondary' }}>{t('common.cancel')}</Button>
            <Button type="submit" variant="contained" disabled={submitting} sx={{ bgcolor: 'primary.main', color: 'primary.contrastText', '&:hover': { bgcolor: 'primary.dark' } }}>
              {submitting ? <CircularProgress size={20} /> : t('common.save')}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      {/* DIALOG 2: EDIT CONTACT */}
      <Dialog open={openEditModal} onClose={() => setOpenEditModal(false)} fullWidth maxWidth="xs">
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6" sx={{ fontFamily: 'Manrope, sans-serif', fontWeight: 700 }}>
            {t('contacts.modal_edit_title')}
          </Typography>
          <IconButton onClick={() => setOpenEditModal(false)} sx={{ color: 'text.secondary' }}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <Box component="form" onSubmit={handleEditSubmit}>
          <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: 1 }}>
            {actionError && <Alert severity="error">{actionError}</Alert>}
            <TextField
              label={t('contacts.modal_add_name')}
              required
              fullWidth
              value={name}
              onChange={(e) => setName(e.target.value)}
              sx={{ '& .MuiOutlinedInput-root': { bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(0, 0, 0, 0.2)' : 'background.default' } }}
            />
            <TextField
              label={t('contacts.modal_add_phone')}
              fullWidth
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              sx={{ '& .MuiOutlinedInput-root': { bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(0, 0, 0, 0.2)' : 'background.default' } }}
            />
            <TextField
              label="Email"
              type="email"
              fullWidth
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              sx={{ '& .MuiOutlinedInput-root': { bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(0, 0, 0, 0.2)' : 'background.default' } }}
            />
            <TextField
              label={t('contacts.modal_add_notes')}
              fullWidth
              multiline
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              sx={{ '& .MuiOutlinedInput-root': { bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(0, 0, 0, 0.2)' : 'background.default' } }}
            />
            <FormControl fullWidth size="small">
              <InputLabel sx={{ color: 'text.secondary' }}>{t('contacts.modal_add_folder')}</InputLabel>
              <Select value={folderId} onChange={(e) => setFolderId(e.target.value)} label={t('contacts.modal_add_folder')}>
                <MenuItem value="">{t('contacts.modal_add_no_folder')}</MenuItem>
                {folders.map((f) => (
                  <MenuItem key={f.id} value={f.id}>
                    {f.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </DialogContent>
          <DialogActions sx={{ p: 3 }}>
            <Button onClick={() => setOpenEditModal(false)} sx={{ color: 'text.secondary' }}>{t('common.cancel')}</Button>
            <Button type="submit" variant="contained" disabled={submitting} sx={{ bgcolor: 'primary.main', color: 'primary.contrastText', '&:hover': { bgcolor: 'primary.dark' } }}>
              {submitting ? <CircularProgress size={20} /> : t('common.save')}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>
    </Box>
  );
};

export default ContactsPage;
