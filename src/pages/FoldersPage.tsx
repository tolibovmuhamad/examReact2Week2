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
  TextField,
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
  LinearProgress,
  Divider,
} from '@mui/material';
import {
  Folder as FolderIcon,
  Add as AddIcon,
  MoreVert as MoreVertIcon,
  Close as CloseIcon,
  FamilyRestroom as FamilyIcon,
  Work as WorkIcon,
  RocketLaunch as ProjectIcon,
  FlightTakeoff as TravelIcon,
} from '@mui/icons-material';
import { useFolderStore, useContactStore, useDebtStore } from '../store';
import type { Folder } from '../store';

const FoldersPage: React.FC = () => {
  const { t } = useTranslation();
  const { folders, fetchFolders, createFolder, updateFolder, deleteFolder } = useFolderStore();
  const { contacts, fetchContacts } = useContactStore();
  const { debts, fetchDebts } = useDebtStore();

  const [loading, setLoading] = useState(true);

  // Dropdown actions menu
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedFolder, setSelectedFolder] = useState<Folder | null>(null);

  // Modal Dialogs state
  const [openAddModal, setOpenAddModal] = useState(false);
  const [openEditModal, setOpenEditModal] = useState(false);

  // Form inputs
  const [name, setName] = useState('');
  const [color, setColor] = useState('#6366F1');

  const [submitting, setSubmitting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    const initData = async () => {
      setLoading(true);
      try {
        await Promise.all([fetchFolders(), fetchContacts(), fetchDebts()]);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    initData();
  }, [fetchFolders, fetchContacts, fetchDebts]);

  const handleMenuClick = (event: React.MouseEvent<HTMLButtonElement>, folder: Folder) => {
    event.stopPropagation();
    setAnchorEl(event.currentTarget);
    setSelectedFolder(folder);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleOpenAdd = () => {
    setName('');
    setColor('#6366F1');
    setActionError(null);
    setOpenAddModal(true);
  };

  const handleOpenEdit = () => {
    if (!selectedFolder) return;
    setName(selectedFolder.name);
    setColor(selectedFolder.color || '#6366F1');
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
      await createFolder(name, color);
      setOpenAddModal(false);
    } catch (err: unknown) {
      const error = err as { response?: { data?: { error?: string } }; message?: string };
      setActionError(error.response?.data?.error || error.message || t('folders.error_create'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFolder || !name.trim()) return;
    setSubmitting(true);
    setActionError(null);
    try {
      await updateFolder(selectedFolder.id, name, color);
      setOpenEditModal(false);
    } catch (err: unknown) {
      const error = err as { response?: { data?: { error?: string } }; message?: string };
      setActionError(error.response?.data?.error || error.message || t('folders.error_update'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedFolder) return;
    if (
      window.confirm(
        t('folders.delete_confirm', { name: selectedFolder.name })
      )
    ) {
      try {
        await deleteFolder(selectedFolder.id);
        handleMenuClose();
        // Refresh contacts to update UI folder mappings
        await fetchContacts();
      } catch (err) {
        console.error(err);
      }
    }
  };

  const getFolderStats = (folderId: string) => {
    const folderContacts = contacts.filter((c) => c.folder_id === folderId);
    let receive = 0;
    let pay = 0;

    folderContacts.forEach((c) => {
      const contactDebts = debts.filter((d) => d.contact_id === c.id);
      contactDebts.forEach((d) => {
        const payments = useDebtStore((state) => state.payments[d.id]) || [];
        const paidAmt = payments.reduce((sum: number, p: { amount: number }) => sum + p.amount, 0);
        const unpaidAmt = Math.max(0, d.amount - (d.status === 'paid' ? d.amount : paidAmt));

        if (d.status !== 'paid') {
          if (d.direction === 'they_owe_me') {
            receive += unpaidAmt;
          } else {
            pay += unpaidAmt;
          }
        }
      });
    });

    return {
      contactsCount: folderContacts.length,
      receive,
      pay,
      net: receive - pay,
    };
  };

  // Select a contextual icon based on folder name keywords
  const getFolderIcon = (name: string, colorCode: string) => {
    const n = name.toLowerCase();
    const style = { color: colorCode || '#6366F1', fontSize: 28 };
    if (n.includes('семь') || n.includes('род')) {
      return <FamilyIcon sx={style} />;
    } else if (n.includes('раб') || n.includes('офис') || n.includes('бизн')) {
      return <WorkIcon sx={style} />;
    } else if (n.includes('прое') || n.includes('старт')) {
      return <ProjectIcon sx={style} />;
    } else if (n.includes('пут') || n.includes('дорог') || n.includes('отды')) {
      return <TravelIcon sx={style} />;
    }
    return <FolderIcon sx={style} />;
  };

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
            {t('folders.title')}
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
            {t('folders.subtitle')}
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          sx={{ bgcolor: 'primary.main', color: 'primary.contrastText', fontWeight: 700, '&:hover': { bgcolor: 'primary.dark' } }}
          onClick={handleOpenAdd}
        >
          {t('folders.btn_add')}
        </Button>
      </Box>

      {/* Folders Bento Grid */}
      <Grid container spacing={3}>
        {folders.map((f) => {
          const stats = getFolderStats(f.id);
          const colorCode = f.color || '#6366F1';
          const progressVal = stats.receive + stats.pay > 0 ? (stats.receive / (stats.receive + stats.pay)) * 100 : 0;

          return (
            <Grid size={{ xs: 12, sm: 6, lg: 3 }} key={f.id}>
              <Card
                sx={{
                  bgcolor: 'background.paper',
                  borderRadius: '20px',
                  border: '1px solid',
                  borderColor: 'divider',
                  cursor: 'pointer',
                  p: 2,
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  '&:hover': {
                    bgcolor: 'action.hover',
                    borderColor: 'primary.light',
                    transform: 'translateY(-2px)',
                  },
                }}
              >
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                  <Box sx={{ width: 44, height: 44, borderRadius: '12px', bgcolor: `action.hover`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {getFolderIcon(f.name, colorCode)}
                  </Box>
                  <IconButton size="small" onClick={(e) => handleMenuClick(e, f)} sx={{ color: 'text.secondary' }}>
                    <MoreVertIcon />
                  </IconButton>
                </Box>

                <Typography variant="h6" sx={{ color: 'text.primary', fontWeight: 700, mb: 3 }}>
                  {f.name}
                </Typography>

                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="caption" sx={{ color: 'text.secondary', textTransform: 'uppercase', fontSize: '10px', fontWeight: 600 }}>
                      {t('folders.net_balance')}
                    </Typography>
                    <Typography
                      sx={{
                        fontFamily: 'Manrope, sans-serif',
                        fontWeight: 700,
                        fontSize: '13px',
                        color: stats.net >= 0 ? 'secondary.main' : 'error.main',
                      }}
                    >
                      {stats.net >= 0 ? '+' : ''}{stats.net.toLocaleString('ru-RU')} TJS
                    </Typography>
                  </Box>

                  <LinearProgress
                    variant="determinate"
                    value={progressVal}
                    sx={{
                      height: 4,
                      bgcolor: 'divider',
                      borderRadius: '2px',
                      '& .MuiLinearProgress-bar': { bgcolor: stats.net >= 0 ? 'secondary.main' : 'error.main' },
                    }}
                  />

                  <Grid container sx={{ pt: 1 }}>
                    <Grid size={6}>
                      <Typography sx={{ display: 'block', fontSize: '9px', color: 'text.secondary', opacity: 0.5, textTransform: 'uppercase' }}>
                        {t('folders.stat_receive')}
                      </Typography>
                      <Typography sx={{ fontSize: '12px', fontWeight: 600, color: 'text.primary' }}>
                        {stats.receive.toLocaleString('ru-RU')}
                      </Typography>
                    </Grid>
                    <Grid size={6} sx={{ borderLeft: '1px solid', borderColor: 'divider', pl: 1 }}>
                      <Typography sx={{ display: 'block', fontSize: '9px', color: 'text.secondary', opacity: 0.5, textTransform: 'uppercase' }}>
                        {t('folders.stat_pay')}
                      </Typography>
                      <Typography sx={{ fontSize: '12px', fontWeight: 600, color: 'error.main' }}>
                        {stats.pay.toLocaleString('ru-RU')}
                      </Typography>
                    </Grid>
                  </Grid>
                </Box>
              </Card>
            </Grid>
          );
        })}

        {/* Add New Dashed Card */}
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <Box
            onClick={handleOpenAdd}
            sx={{
              border: '2px dashed',
              borderColor: 'divider',
              borderRadius: '20px',
              height: 200,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: 'text.secondary',
              transition: 'all 0.2s',
              '&:hover': {
                borderColor: 'primary.main',
                bgcolor: 'action.hover',
                color: 'text.primary',
              },
            }}
          >
            <Box sx={{ width: 44, height: 44, borderRadius: '50%', border: '2px dashed', borderColor: 'divider', display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 2 }}>
              <AddIcon />
            </Box>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              {t('folders.create_new')}
            </Typography>
          </Box>
        </Grid>
      </Grid>

      {/* Summary Table Section */}
      <Card sx={{ mt: 2, bgcolor: 'background.paper', p: 3, borderRadius: '20px' }}>
        <Typography variant="h5" sx={{ fontFamily: 'Manrope, sans-serif', fontWeight: 700, mb: 3, fontSize: '18px', color: 'text.primary' }}>
          {t('folders.table_title')}
        </Typography>
        <TableContainer sx={{ border: 'none', background: 'transparent' }}>
          <Table>
            <TableHead>
              <TableRow sx={{ borderBottom: '1px solid', borderColor: 'divider' }}>
                <TableCell sx={{ color: 'text.secondary', opacity: 0.6, fontWeight: 700, fontSize: '11px', textTransform: 'uppercase' }}>{t('folders.table_folder')}</TableCell>
                <TableCell sx={{ color: 'text.secondary', opacity: 0.6, fontWeight: 700, fontSize: '11px', textTransform: 'uppercase' }}>{t('folders.table_contacts')}</TableCell>
                <TableCell align="right" sx={{ color: 'text.secondary', opacity: 0.6, fontWeight: 700, fontSize: '11px', textTransform: 'uppercase' }}>{t('folders.table_receive')}</TableCell>
                <TableCell align="right" sx={{ color: 'text.secondary', opacity: 0.6, fontWeight: 700, fontSize: '11px', textTransform: 'uppercase' }}>{t('folders.table_pay')}</TableCell>
                <TableCell align="right" sx={{ color: 'text.secondary', opacity: 0.6, fontWeight: 700, fontSize: '11px', textTransform: 'uppercase' }}>{t('folders.table_net')}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {folders.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ py: 4, color: 'text.secondary', opacity: 0.5 }}>
                    {t('folders.table_empty')}
                  </TableCell>
                </TableRow>
              ) : (
                folders.map((f) => {
                  const stats = getFolderStats(f.id);
                  return (
                    <TableRow key={f.id} sx={{ borderBottom: '1px solid', borderColor: 'divider' }}>
                      <TableCell sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <FolderIcon sx={{ color: f.color || 'primary.main', fontSize: 18 }} />
                        <Typography sx={{ color: 'text.primary', fontWeight: 600, fontSize: '14px' }}>{f.name}</Typography>
                      </TableCell>
                      <TableCell sx={{ color: 'text.secondary', fontSize: '14px' }}>
                        {stats.contactsCount} {t('folders.table_contacts_unit')}
                      </TableCell>
                      <TableCell align="right" sx={{ fontFamily: 'Manrope, sans-serif', fontWeight: 700, color: 'text.primary' }}>
                        {stats.receive.toLocaleString('ru-RU')}
                      </TableCell>
                      <TableCell align="right" sx={{ fontFamily: 'Manrope, sans-serif', fontWeight: 700, color: 'error.main' }}>
                        {stats.pay.toLocaleString('ru-RU')}
                      </TableCell>
                      <TableCell align="right" sx={{ fontFamily: 'Manrope, sans-serif', fontWeight: 700, color: stats.net >= 0 ? 'secondary.main' : 'error.main' }}>
                        {stats.net >= 0 ? '+' : ''}{stats.net.toLocaleString('ru-RU')}
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>

      {/* Row context menu */}
      <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleMenuClose} slotProps={{ paper: { sx: { bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider', backgroundImage: 'none' } } }}>
        <MuiMenuItem onClick={handleOpenEdit} sx={{ color: 'text.primary' }}>{t('common.edit')}</MuiMenuItem>
        <Divider sx={{ borderColor: 'divider' }} />
        <MuiMenuItem onClick={handleDelete} sx={{ color: 'error.main' }}>{t('common.delete')}</MuiMenuItem>
      </Menu>

      {/* DIALOG 1: ADD FOLDER */}
      <Dialog open={openAddModal} onClose={() => setOpenAddModal(false)} fullWidth maxWidth="xs">
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6" sx={{ fontFamily: 'Manrope, sans-serif', fontWeight: 700 }}>
            {t('folders.modal_add_title')}
          </Typography>
          <IconButton onClick={() => setOpenAddModal(false)} sx={{ color: 'text.secondary' }}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <Box component="form" onSubmit={handleAddSubmit}>
          <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: 1 }}>
            {actionError && <Alert severity="error">{actionError}</Alert>}
            <TextField
              label={t('folders.modal_add_name')}
              required
              fullWidth
              value={name}
              onChange={(e) => setName(e.target.value)}
              sx={{ '& .MuiOutlinedInput-root': { bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(0, 0, 0, 0.2)' : 'background.default' } }}
            />
            <TextField
              label={t('folders.modal_add_color')}
              fullWidth
              value={color}
              placeholder="#6366F1"
              onChange={(e) => setColor(e.target.value)}
              sx={{ '& .MuiOutlinedInput-root': { bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(0, 0, 0, 0.2)' : 'background.default' } }}
            />
          </DialogContent>
          <DialogActions sx={{ p: 3 }}>
            <Button onClick={() => setOpenAddModal(false)} sx={{ color: 'text.secondary' }}>{t('common.cancel')}</Button>
            <Button type="submit" variant="contained" disabled={submitting} sx={{ bgcolor: 'primary.main', color: 'primary.contrastText', '&:hover': { bgcolor: 'primary.dark' } }}>
              {submitting ? <CircularProgress size={20} /> : t('common.save')}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      {/* DIALOG 2: EDIT FOLDER */}
      <Dialog open={openEditModal} onClose={() => setOpenEditModal(false)} fullWidth maxWidth="xs">
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6" sx={{ fontFamily: 'Manrope, sans-serif', fontWeight: 700 }}>
            {t('folders.modal_edit_title')}
          </Typography>
          <IconButton onClick={() => setOpenEditModal(false)} sx={{ color: 'text.secondary' }}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <Box component="form" onSubmit={handleEditSubmit}>
          <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: 1 }}>
            {actionError && <Alert severity="error">{actionError}</Alert>}
            <TextField
              label={t('folders.modal_add_name')}
              required
              fullWidth
              value={name}
              onChange={(e) => setName(e.target.value)}
              sx={{ '& .MuiOutlinedInput-root': { bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(0, 0, 0, 0.2)' : 'background.default' } }}
            />
            <TextField
              label={t('folders.modal_add_color')}
              fullWidth
              value={color}
              onChange={(e) => setColor(e.target.value)}
              sx={{ '& .MuiOutlinedInput-root': { bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(0, 0, 0, 0.2)' : 'background.default' } }}
            />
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

export default FoldersPage;
