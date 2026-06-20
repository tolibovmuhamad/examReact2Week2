import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useThemeStore } from '../store';
import {
  Box,
  Container,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Divider,
  IconButton,
} from '@mui/material';
import {
  WifiOff as WifiOffIcon,
  Translate as TranslateIcon,
  Sync as SyncIcon,
  Shield as ShieldIcon,
  PersonAdd as PersonAddIcon,
  ReceiptLong as ReceiptLongIcon,
  Leaderboard as LeaderboardIcon,
  ArrowForward as ArrowForwardIcon,
  QueryStats as QueryStatsIcon,
  History as HistoryIcon,
  Folder as FolderIcon,
  DataExploration as DataExplorationIcon,
  IosShare as IosShareIcon,
  Group as GroupIcon,
  ExpandMore as ExpandMoreIcon,
  CheckCircle as CheckCircleIcon,
  Brightness4 as Brightness4Icon,
  Brightness7 as Brightness7Icon,
} from '@mui/icons-material';

/**
 * LandingPage: The welcome/landing page of the Qarz application.
 * Explains what the app does, key benefits, tools, pricing plans, and FAQs.
 */
const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const { mode: themeMode, toggleTheme } = useThemeStore();
  
  // State tracking which FAQ question is expanded (null if none)
  const [activeFaq, setActiveFaq] = useState<string | null>(null);

  /**
   * Toggles the FAQ accordion item.
   * If the clicked item is already open, it closes it. Otherwise, it opens it.
   */
  const handleFaqToggle = (panelName: string) => {
    if (activeFaq === panelName) {
      setActiveFaq(null);
    } else {
      setActiveFaq(panelName);
    }
  };

  // Determine localized active language codes for style adjustments
  const currentLanguage = i18n.language || '';
  const isRussian = currentLanguage.startsWith('ru');
  const isTajik = currentLanguage.startsWith('tj') || currentLanguage.startsWith('tg');
  const isEnglish = currentLanguage.startsWith('en');

  // Background and border colors derived from the active theme mode
  const isDarkMode = themeMode === 'dark';
  const headerBackgroundColor = isDarkMode ? 'rgba(19, 19, 27, 0.8)' : 'rgba(255, 255, 255, 0.8)';
  const languageContainerBgColor = isDarkMode ? '#1f1f27' : 'rgba(0, 0, 0, 0.04)';
  const bodyTextGradient = isDarkMode
    ? 'linear-gradient(90deg, #c0c1ff 0%, #4ae176 100%)'
    : 'linear-gradient(90deg, #4f46e5 0%, #16a34a 100%)';
  const howItWorksSectionBgColor = isDarkMode ? 'rgba(13, 13, 21, 0.5)' : 'rgba(0, 0, 0, 0.02)';
  const footerBackgroundColor = isDarkMode ? '#0d0d15' : 'background.paper';

  // Array of application features/benefits shown in Hero badges
  const heroFeatures = [
    { label: t('landing.offline_badge'), icon: <WifiOffIcon sx={{ color: '#4ae176' }} /> },
    { label: t('landing.multilingual_badge'), icon: <TranslateIcon sx={{ color: 'primary.main' }} /> },
    { label: t('landing.sync_badge'), icon: <SyncIcon sx={{ color: '#ffb3ad' }} /> },
    { label: t('landing.security_badge'), icon: <ShieldIcon sx={{ color: '#4ae176' }} /> },
  ];

  // Array of 3 key steps in "How It Works"
  const workflowSteps = [
    { title: t('landing.step1_title'), desc: t('landing.step1_desc'), icon: <PersonAddIcon sx={{ color: 'primary.main', fontSize: 32 }} />, bg: 'rgba(99, 102, 241, 0.1)' },
    { title: t('landing.step2_title'), desc: t('landing.step2_desc'), icon: <ReceiptLongIcon sx={{ color: '#4ae176', fontSize: 32 }} />, bg: 'rgba(74, 225, 118, 0.1)' },
    { title: t('landing.step3_title'), desc: t('landing.step3_desc'), icon: <LeaderboardIcon sx={{ color: '#ffb3ad', fontSize: 32 }} />, bg: 'rgba(255, 179, 173, 0.1)' },
  ];

  // FAQ contents
  const faqItems = [
    { q: t('landing.faq_q1'), a: t('landing.faq_a1') },
    { q: t('landing.faq_q2'), a: t('landing.faq_a2') },
    { q: t('landing.faq_q3'), a: t('landing.faq_a3') },
    { q: t('landing.faq_q4'), a: t('landing.faq_a4') }
  ];

  return (
    <Box sx={{ bgcolor: 'background.default', color: 'text.primary', minHeight: '100vh', overflowX: 'hidden' }}>
      {/* PERSISTENT WEB APP HEADER */}
      <Box
        component="header"
        sx={{
          position: 'fixed',
          top: 0,
          width: '100%',
          zIndex: 100,
          backdropFilter: 'blur(12px)',
          bgcolor: headerBackgroundColor,
          borderBottom: '1px solid',
          borderColor: 'divider',
        }}
      >
        <Container
          maxWidth="lg"
          sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 1.5 }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Typography
              variant="h4"
              sx={{
                fontFamily: 'Manrope, sans-serif',
                fontWeight: 800,
                color: 'primary.main',
                cursor: 'pointer',
              }}
              onClick={() => navigate('/')}
            >
              Qarz
            </Typography>
            <Box sx={{ display: { xs: 'none', md: 'flex' }, gap: 3 }}>
              <Button sx={{ color: 'primary.main', fontWeight: 700 }}>{t('landing.landing_nav')}</Button>
              <Button sx={{ color: 'text.secondary', fontWeight: 500 }}>{t('landing.pricing_nav')}</Button>
              <Button sx={{ color: 'text.secondary', fontWeight: 500 }}>{t('landing.about_nav')}</Button>
            </Box>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <IconButton onClick={toggleTheme} sx={{ color: 'text.secondary' }}>
              {themeMode === 'light' ? <Brightness4Icon /> : <Brightness7Icon />}
            </IconButton>

            {/* Language Selector Controls */}
            <Box sx={{ display: { xs: 'none', sm: 'flex' }, bgcolor: languageContainerBgColor, borderRadius: '8px', p: 0.5 }}>
              <Button
                onClick={() => i18n.changeLanguage('ru')}
                size="small"
                sx={{
                  minWidth: 32,
                  p: 0.5,
                  color: isRussian ? 'primary.main' : 'text.secondary',
                  fontWeight: isRussian ? 700 : 500,
                }}
              >
                RU
              </Button>
              <Button
                onClick={() => i18n.changeLanguage('tj')}
                size="small"
                sx={{
                  minWidth: 32,
                  p: 0.5,
                  color: isTajik ? 'primary.main' : 'text.secondary',
                  fontWeight: isTajik ? 700 : 500,
                }}
              >
                TJ
              </Button>
              <Button
                onClick={() => i18n.changeLanguage('en')}
                size="small"
                sx={{
                  minWidth: 32,
                  p: 0.5,
                  color: isEnglish ? 'primary.main' : 'text.secondary',
                  fontWeight: isEnglish ? 700 : 500,
                }}
              >
                EN
              </Button>
            </Box>
            
            <Button
              sx={{ color: 'text.secondary', fontWeight: 500 }}
              onClick={() => navigate('/login')}
            >
              {t('landing.login')}
            </Button>
            <Button
              variant="contained"
              sx={{ bgcolor: 'primary.main', fontWeight: 700 }}
              onClick={() => navigate('/register')}
            >
              {t('landing.register')}
            </Button>
          </Box>
        </Container>
      </Box>

      {/* HERO SECTION */}
      <Container maxWidth="md" sx={{ pt: 20, pb: 10, textAlign: 'center', position: 'relative' }}>
        {/* Glow Blobs for premium design aesthetics */}
        <Box
          sx={{
            position: 'absolute',
            top: -100,
            right: -100,
            width: 384,
            height: 384,
            bgcolor: 'rgba(99, 102, 241, 0.1)',
            filter: 'blur(120px)',
            borderRadius: '50%',
            zIndex: 0,
          }}
        />
        <Box
          sx={{
            position: 'absolute',
            top: '50%',
            left: -100,
            width: 256,
            height: 256,
            bgcolor: 'rgba(74, 225, 118, 0.08)',
            filter: 'blur(100px)',
            borderRadius: '50%',
            zIndex: 0,
          }}
        />

        <Box sx={{ position: 'relative', zIndex: 1 }}>
          <Box
            sx={{
              display: 'inline-block',
              px: 2,
              py: 0.5,
              bgcolor: isDarkMode ? '#34343d' : 'rgba(74, 225, 118, 0.08)',
              borderRadius: '9999px',
              border: '1px solid rgba(74, 225, 118, 0.2)',
              mb: 3,
            }}
          >
            <Typography variant="caption" sx={{ color: '#4ae176', fontWeight: 700, letterSpacing: '0.1em' }}>
              {t('landing.smart_debt_mgmt')}
            </Typography>
          </Box>
          <Typography
            variant="h1"
            sx={{
              fontSize: { xs: '36px', md: '56px' },
              lineHeight: 1.2,
              mb: 3,
              fontFamily: 'Manrope, sans-serif',
              fontWeight: 800,
            }}
          >
            {t('landing.hero_title_1')} <br />
            <Box
              component="span"
              sx={{
                background: bodyTextGradient,
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              {t('landing.hero_title_2')}
            </Box>
          </Typography>
          
          <Typography
            variant="body1"
            sx={{
              color: 'text.secondary',
              fontSize: '18px',
              mb: 5,
              maxWidth: 600,
              mx: 'auto',
              fontFamily: 'Inter, sans-serif',
            }}
          >
            {t('landing.hero_subtitle')}
          </Typography>
          
          <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 2, justifyContent: 'center', alignItems: 'center', mb: 8 }}>
            <Button
              variant="contained"
              size="large"
              sx={{
                bgcolor: 'primary.main',
                px: 5,
                py: 2,
                borderRadius: '16px',
                fontSize: '18px',
                fontWeight: 700,
                boxShadow: '0 8px 16px rgba(99, 102, 241, 0.2)',
              }}
              onClick={() => navigate('/register')}
            >
              {t('landing.start_free')}
            </Button>
            <Button
              endIcon={<ArrowForwardIcon />}
              sx={{ color: 'primary.main', fontWeight: 700, '&:hover': { textDecoration: 'underline' } }}
              onClick={() => navigate('/register')}
            >
              {t('landing.create_account')}
            </Button>
          </Box>

          {/* Feature Badges grid */}
          <Grid container spacing={2} sx={{ justifyContent: 'center' }}>
            {heroFeatures.map((feature, featureIndex) => (
              <Grid size={{ xs: 6, md: 3 }} key={featureIndex}>
                <Card>
                  <CardContent sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1, py: '16px !important' }}>
                    {feature.icon}
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      {feature.label}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>
      </Container>

      {/* HOW IT WORKS SECTION */}
      <Box sx={{ py: 10, bgcolor: howItWorksSectionBgColor }}>
        <Container maxWidth="lg">
          <Box sx={{ textAlign: 'center', mb: 8 }}>
            <Typography variant="h2" sx={{ fontFamily: 'Manrope, sans-serif', fontWeight: 700, mb: 1, fontSize: '32px' }}>
              {t('landing.how_it_works_title')}
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              {t('landing.how_it_works_subtitle')}
            </Typography>
          </Box>
          <Grid container spacing={4}>
            {workflowSteps.map((step, stepIndex) => (
              <Grid size={{ xs: 12, md: 4 }} key={stepIndex} sx={{ textAlign: 'center' }}>
                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <Box sx={{ width: 64, height: 64, borderRadius: '16px', bgcolor: step.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 3 }}>
                    {step.icon}
                  </Box>
                  <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
                    {step.title}
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'text.secondary', maxWidth: 280 }}>
                    {step.desc}
                  </Typography>
                </Box>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* BENTO GRID PRODUCT TOOLS */}
      <Container maxWidth="lg" sx={{ py: 10 }}>
        <Typography variant="h2" sx={{ fontFamily: 'Manrope, sans-serif', fontWeight: 700, mb: 6, textAlign: 'center', fontSize: '32px' }}>
          {t('landing.tools_title')}
        </Typography>
        <Grid container spacing={3}>
          {/* Card 1: Debt statistics visualizer mock */}
          <Grid size={{ xs: 12, md: 8 }}>
            <Card sx={{ p: 3, height: '100%' }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>{t('landing.tool1_title')}</Typography>
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>{t('landing.tool1_desc')}</Typography>
                </Box>
                <Box sx={{ width: 48, height: 48, borderRadius: '12px', bgcolor: 'rgba(99, 102, 241, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <QueryStatsIcon sx={{ color: 'primary.main' }} />
                </Box>
              </Box>
              <Box sx={{ bgcolor: 'background.default', p: 2.5, borderRadius: '12px', border: '1px solid', borderColor: 'divider' }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1, alignItems: 'flex-end' }}>
                  <Typography sx={{ fontWeight: 600, fontSize: '14px' }}>{t('landing.tool1_debt_label')}</Typography>
                  <Typography sx={{ fontFamily: 'Manrope, sans-serif', fontWeight: 700, color: '#4ae176', fontSize: '20px' }}>5,000 TJS</Typography>
                </Box>
                <Box sx={{ height: 8, bgcolor: 'rgba(74, 225, 118, 0.1)', borderRadius: '4px', overflow: 'hidden', mb: 1 }}>
                  <Box sx={{ width: '65%', height: '100%', bgcolor: '#4ae176' }} />
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>{t('landing.tool1_paid_label')}</Typography>
                  <Typography variant="caption" sx={{ color: '#4ae176', fontWeight: 700 }}>65%</Typography>
                </Box>
              </Box>
            </Card>
          </Grid>
          
          {/* Card 2: History log mock */}
          <Grid size={{ xs: 12, md: 4 }}>
            <Card sx={{ p: 3, height: '100%' }}>
              <Box sx={{ width: 48, height: 48, borderRadius: '12px', bgcolor: 'rgba(255, 179, 173, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 3 }}>
                <HistoryIcon sx={{ color: '#ffb3ad' }} />
              </Box>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>{t('landing.tool2_title')}</Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>{t('landing.tool2_desc')}</Typography>
            </Card>
          </Grid>
          
          {/* Card 3: Folders mock */}
          <Grid size={{ xs: 12, md: 4 }}>
            <Card sx={{ p: 3, height: '100%' }}>
              <Box sx={{ width: 48, height: 48, borderRadius: '12px', bgcolor: 'rgba(74, 225, 118, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 3 }}>
                <FolderIcon sx={{ color: '#4ae176' }} />
              </Box>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>{t('landing.tool3_title')}</Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>{t('landing.tool3_desc')}</Typography>
            </Card>
          </Grid>
          
          {/* Card 4: Reports charts mock */}
          <Grid size={{ xs: 12, md: 8 }}>
            <Card sx={{ p: 3, height: '100%' }}>
              <Grid container spacing={2} sx={{ alignItems: 'center' }}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Box sx={{ width: 48, height: 48, borderRadius: '12px', bgcolor: 'rgba(99, 102, 241, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 2 }}>
                    <DataExplorationIcon sx={{ color: 'primary.main' }} />
                  </Box>
                  <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>{t('landing.tool4_title')}</Typography>
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>{t('landing.tool4_desc')}</Typography>
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Box sx={{ height: 120, bgcolor: 'background.default', borderRadius: '12px', border: '1px solid', borderColor: 'divider', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', p: 2, gap: 1 }}>
                    <Box sx={{ width: '15%', bgcolor: 'rgba(99, 102, 241, 0.4)', height: '40%', borderRadius: '2px 2px 0 0' }} />
                    <Box sx={{ width: '15%', bgcolor: 'rgba(99, 102, 241, 0.6)', height: '70%', borderRadius: '2px 2px 0 0' }} />
                    <Box sx={{ width: '15%', bgcolor: '#6366F1', height: '90%', borderRadius: '2px 2px 0 0' }} />
                    <Box sx={{ width: '15%', bgcolor: 'rgba(99, 102, 241, 0.8)', height: '60%', borderRadius: '2px 2px 0 0' }} />
                    <Box sx={{ width: '15%', bgcolor: '#4ae176', height: '45%', borderRadius: '2px 2px 0 0' }} />
                  </Box>
                </Grid>
              </Grid>
            </Card>
          </Grid>
          
          {/* Card 5 & 6 Row */}
          <Grid size={12}>
            <Card sx={{ p: 3 }}>
              <Grid container spacing={4}>
                <Grid size={{ xs: 12, md: 6 }} sx={{ display: 'flex', gap: 2 }}>
                  <IosShareIcon sx={{ color: '#4ae176', fontSize: 28 }} />
                  <Box>
                    <Typography sx={{ fontWeight: 700, mb: 0.5 }}>{t('landing.tool5_title')}</Typography>
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>{t('landing.tool5_desc')}</Typography>
                  </Box>
                </Grid>
                <Grid size={{ xs: 12, md: 6 }} sx={{ display: 'flex', gap: 2 }}>
                  <GroupIcon sx={{ color: 'primary.main', fontSize: 28 }} />
                  <Box>
                    <Typography sx={{ fontWeight: 700, mb: 0.5 }}>{t('landing.tool6_title')}</Typography>
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>{t('landing.tool6_desc')}</Typography>
                  </Box>
                </Grid>
              </Grid>
            </Card>
          </Grid>
        </Grid>
      </Container>

      {/* STATS SECTION */}
      <Box sx={{ py: 8, bgcolor: 'rgba(99, 102, 241, 0.05)' }}>
        <Container maxWidth="lg">
          <Grid container spacing={4} sx={{ textAlign: 'center' }}>
            <Grid size={{ xs: 12, md: 4 }}>
              <Typography variant="h2" sx={{ fontFamily: 'Manrope, sans-serif', fontWeight: 800, color: 'primary.main', mb: 1 }}>{t('landing.stat1_val')}</Typography>
              <Typography variant="overline" sx={{ color: 'text.secondary', fontWeight: 600, letterSpacing: '0.1em' }}>{t('landing.stat1_lbl')}</Typography>
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <Typography variant="h2" sx={{ fontFamily: 'Manrope, sans-serif', fontWeight: 800, color: '#4ae176', mb: 1 }}>{t('landing.stat2_val')}</Typography>
              <Typography variant="overline" sx={{ color: 'text.secondary', fontWeight: 600, letterSpacing: '0.1em' }}>{t('landing.stat2_lbl')}</Typography>
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <Typography variant="h2" sx={{ fontFamily: 'Manrope, sans-serif', fontWeight: 800, color: '#ffb3ad', mb: 1 }}>{t('landing.stat3_val')}</Typography>
              <Typography variant="overline" sx={{ color: 'text.secondary', fontWeight: 600, letterSpacing: '0.1em' }}>{t('landing.stat3_lbl')}</Typography>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* PRICING SECTION */}
      <Container maxWidth="md" sx={{ py: 10 }}>
        <Typography variant="h2" sx={{ fontFamily: 'Manrope, sans-serif', fontWeight: 700, mb: 6, textAlign: 'center', fontSize: '32px' }}>
          {t('landing.pricing_title')}
        </Typography>
        <Grid container spacing={4}>
          {/* Tariff 1: Free */}
          <Grid size={{ xs: 12, md: 6 }}>
            <Card sx={{ p: 4, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <Box>
                <Typography variant="h5" sx={{ fontWeight: 700, mb: 1 }}>{t('landing.tariff_free_title')}</Typography>
                <Typography variant="h3" sx={{ fontFamily: 'Manrope, sans-serif', fontWeight: 800, mb: 1 }}>{t('landing.tariff_free_price')}</Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary', mb: 4 }}>{t('landing.tariff_free_desc')}</Typography>
                <Divider sx={{ mb: 3 }} />
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mb: 4 }}>
                  {[t('landing.tariff_free_feature1'), t('landing.tariff_free_feature2'), t('landing.tariff_free_feature3'), t('landing.tariff_free_feature4')].map((itemText, i) => (
                    <Box key={i} sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                      <CheckCircleIcon sx={{ color: '#4ae176', fontSize: 20 }} />
                      <Typography sx={{ color: 'text.secondary', fontSize: '14px' }}>{itemText}</Typography>
                    </Box>
                  ))}
                </Box>
              </Box>
              <Button variant="outlined" fullWidth sx={{ borderColor: 'divider', color: 'text.primary', py: 1.5, '&:hover': { bgcolor: 'action.hover', borderColor: 'divider' } }}>
                {t('landing.tariff_free_btn')}
              </Button>
            </Card>
          </Grid>
          
          {/* Tariff 2: Pro */}
          <Grid size={{ xs: 12, md: 6 }}>
            <Card sx={{ border: '2px solid', borderColor: 'primary.main', p: 4, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', position: 'relative', overflow: 'hidden' }}>
              <Box sx={{ position: 'absolute', top: 16, right: -32, bgcolor: 'primary.main', color: '#ffffff', px: 5, py: 0.5, transform: 'rotate(45deg)', fontSize: '10px', fontWeight: 700 }}>{t('landing.popular')}</Box>
              <Box>
                <Typography variant="h5" sx={{ fontWeight: 700, mb: 1, color: 'primary.main' }}>{t('landing.tariff_pro_title')}</Typography>
                <Typography variant="h3" sx={{ fontFamily: 'Manrope, sans-serif', fontWeight: 800, mb: 1 }}>{t('landing.tariff_pro_price')} <Box component="span" sx={{ fontSize: '20px', color: 'text.secondary', fontWeight: 500 }}>{t('landing.tariff_pro_period')}</Box></Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary', mb: 4 }}>{t('landing.tariff_pro_desc')}</Typography>
                <Divider sx={{ mb: 3 }} />
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mb: 4 }}>
                  {[t('landing.tariff_pro_feature1'), t('landing.tariff_pro_feature2'), t('landing.tariff_pro_feature3'), t('landing.tariff_pro_feature4'), t('landing.tariff_pro_feature5')].map((itemText, i) => (
                    <Box key={i} sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                      <CheckCircleIcon sx={{ color: '#4ae176', fontSize: 20 }} />
                      <Typography sx={{ color: 'text.secondary', fontSize: '14px' }}>{itemText}</Typography>
                    </Box>
                  ))}
                </Box>
              </Box>
              <Button variant="contained" fullWidth sx={{ bgcolor: 'primary.main', py: 1.5, '&:hover': { bgcolor: 'primary.dark' } }}>
                {t('landing.tariff_pro_btn')}
              </Button>
            </Card>
          </Grid>
        </Grid>
      </Container>

      {/* FAQ ACCORDION SECTION */}
      <Container maxWidth="sm" sx={{ py: 10 }}>
        <Typography variant="h2" sx={{ fontFamily: 'Manrope, sans-serif', fontWeight: 700, mb: 6, textAlign: 'center', fontSize: '32px' }}>
          {t('landing.faq_title')}
        </Typography>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {faqItems.map((faq, index) => {
            const panelName = `panel${index}`;
            const isPanelExpanded = activeFaq === panelName;

            return (
              <Accordion
                key={index}
                expanded={isPanelExpanded}
                onChange={() => handleFaqToggle(panelName)}
                sx={{
                  bgcolor: 'background.paper',
                  border: '1px solid',
                  borderColor: 'divider',
                  borderRadius: '16px !important',
                  overflow: 'hidden',
                  '&:before': { display: 'none' }
                }}
              >
                <AccordionSummary
                  expandIcon={<ExpandMoreIcon sx={{ color: 'text.secondary' }} />}
                  sx={{ px: 3, py: 1 }}
                >
                  <Typography sx={{ fontWeight: 700 }}>{faq.q}</Typography>
                </AccordionSummary>
                <AccordionDetails sx={{ px: 3, pb: 3, pt: 0, color: 'text.secondary', fontSize: '15px' }}>
                  {faq.a}
                </AccordionDetails>
              </Accordion>
            );
          })}
        </Box>
      </Container>

      {/* FINAL CALL TO ACTION BOX */}
      <Container maxWidth="md" sx={{ py: 10 }}>
        <Box
          sx={{
            background: 'linear-gradient(135deg, rgba(99,102,241,0.15) 0%, rgba(74,225,118,0.05) 100%)',
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: '40px',
            py: 8,
            px: 4,
            textAlign: 'center',
          }}
        >
          <Typography variant="h2" sx={{ fontFamily: 'Manrope, sans-serif', fontWeight: 800, mb: 2, fontSize: { xs: '28px', md: '36px' } }}>
            {t('landing.cta_title')}
          </Typography>
          <Typography sx={{ color: 'text.secondary', mb: 4, maxWidth: 500, mx: 'auto' }}>
            {t('landing.cta_desc')}
          </Typography>
          <Button
            variant="contained"
            size="large"
            sx={{
              bgcolor: 'primary.main',
              px: 6,
              py: 2,
              borderRadius: '16px',
              fontWeight: 700,
              fontSize: '18px',
              boxShadow: '0 10px 20px rgba(99, 102, 241, 0.3)',
            }}
            onClick={() => navigate('/register')}
          >
            {t('landing.start_free')}
          </Button>
        </Box>
      </Container>

      {/* FOOTER SECTION */}
      <Box sx={{ bgcolor: footerBackgroundColor, py: 8, borderTop: '1px solid', borderColor: 'divider' }}>
        <Container maxWidth="lg">
          <Grid container spacing={4} sx={{ mb: 6 }}>
            <Grid size={{ xs: 12, md: 4 }}>
              <Typography variant="h4" sx={{ fontFamily: 'Manrope, sans-serif', fontWeight: 800, color: 'primary.main', mb: 2 }}>
                Qarz
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary', maxWidth: 260, lineHeight: 1.6 }}>
                {t('landing.footer_desc')}
              </Typography>
            </Grid>
            <Grid size={{ xs: 12, md: 8 }}>
              <Grid container spacing={2}>
                {[t('landing.col1_title'), t('landing.col2_title'), t('landing.col3_title')].map((columnTitle, columnIndex) => (
                  <Grid size={4} key={columnIndex}>
                    <Typography sx={{ fontWeight: 700, mb: 2 }}>{columnTitle}</Typography>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                      {columnIndex === 0 && [t('landing.col1_l1'), t('landing.col1_l2'), t('landing.col1_l3')].map((linkText, linkIndex) => <Typography key={linkIndex} variant="body2" sx={{ color: 'text.secondary', cursor: 'pointer', '&:hover': { color: 'secondary.main' } }}>{linkText}</Typography>)}
                      {columnIndex === 1 && [t('landing.col2_l1'), t('landing.col2_l2'), t('landing.col2_l3')].map((linkText, linkIndex) => <Typography key={linkIndex} variant="body2" sx={{ color: 'text.secondary', cursor: 'pointer', '&:hover': { color: 'secondary.main' } }}>{linkText}</Typography>)}
                      {columnIndex === 2 && [t('landing.col3_l1'), t('landing.col3_l2'), t('landing.col3_l3')].map((linkText, linkIndex) => <Typography key={linkIndex} variant="body2" sx={{ color: 'text.secondary', cursor: 'pointer', '&:hover': { color: 'secondary.main' } }}>{linkText}</Typography>)}
                    </Box>
                  </Grid>
                ))}
              </Grid>
            </Grid>
          </Grid>
          <Divider sx={{ mb: 4 }} />
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexDirection: { xs: 'column', sm: 'row' }, gap: 2 }}>
            <Typography variant="caption" sx={{ color: 'text.secondary', opacity: 0.6 }}>
              {t('landing.copyright')}
            </Typography>
          </Box>
        </Container>
      </Box>
    </Box>
  );
};

export default LandingPage;

