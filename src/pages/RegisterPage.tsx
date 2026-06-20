import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import type { FieldErrors } from 'react-hook-form';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Alert,
  Container,
  CircularProgress,
} from '@mui/material';
import { useAuthStore } from '../store';

interface RegisterFormInputs {
  fullName: string;
  emailAddress: string;
  passwordPlain: string;
}

/**
 * RegisterPage: Renders the signup form, validates name, email, and password length,
 * communicates with the auth store, and displays registration errors.
 */
const RegisterPage: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  
  // Retrieve the register action from the Zustand auth store
  const registerAction = useAuthStore((state) => state.register);
  
  // State for rendering error notifications
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormInputs>({
    defaultValues: {
      fullName: '',
      emailAddress: '',
      passwordPlain: '',
    },
  });

  /**
   * Form submit handler: triggers the store registration,
   * redirects on success, and handles API errors.
   */
  const onSubmit = async (data: RegisterFormInputs) => {
    setErrorMessage(null);
    
    try {
      // Call registration action from store
      await registerAction(data.fullName, data.emailAddress, data.passwordPlain);
      
      // Redirect new user to Dashboard
      navigate('/dashboard');
    } catch (caughtError: unknown) {
      // Safely parse unknown catch error object
      const errorDetails = caughtError as {
        response?: {
          data?: {
            error?: string;
          };
        };
        message?: string;
      };
      
      let resolvedErrorMessage = t('register.error_failed');
      
      // Navigate nested objects step-by-step for absolute clarity
      if (errorDetails.response && errorDetails.response.data && errorDetails.response.data.error) {
        resolvedErrorMessage = errorDetails.response.data.error;
      } else if (errorDetails.message) {
        resolvedErrorMessage = errorDetails.message;
      }
      
      setErrorMessage(resolvedErrorMessage);
    }
  };

  const onInvalid = (errors: FieldErrors<RegisterFormInputs>) => {
    const firstError = Object.values(errors)[0];
    if (firstError && firstError.message) {
      setErrorMessage(firstError.message);
    }
  };

  return (
    <Box
      sx={{
        bgcolor: 'background.default',
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        py: 4,
      }}
    >
      <Container maxWidth="xs">
        {/* Clickable Brand Logo Header */}
        <Box sx={{ textAlign: 'center', mb: 4 }}>
          <Typography
            variant="h3"
            onClick={() => navigate('/')}
            sx={{
              fontFamily: 'Manrope, sans-serif',
              fontWeight: 800,
              color: 'primary.main',
              cursor: 'pointer',
              display: 'inline-block',
            }}
          >
            Qarz
          </Typography>
          <Typography
            variant="body2"
            sx={{ color: 'text.secondary', opacity: 0.6, mt: 1, fontFamily: 'Inter, sans-serif' }}
          >
            {t('layout.silent_partner')}
          </Typography>
        </Box>

        <Card sx={{ borderRadius: '20px' }}>
          <CardContent sx={{ p: 4 }}>
            <Typography
              variant="h5"
              sx={{
                fontFamily: 'Manrope, sans-serif',
                fontWeight: 700,
                color: 'text.primary',
                mb: 3,
                textAlign: 'center',
              }}
            >
              {t('register.title')}
            </Typography>

            {/* Display error banner if registration fails */}
            {errorMessage && (
              <Alert severity="error" sx={{ mb: 3, bgcolor: 'rgba(255, 84, 81, 0.08)', color: '#ffb3ad' }}>
                {errorMessage}
              </Alert>
            )}

            <Box component="form" onSubmit={handleSubmit(onSubmit, onInvalid)} noValidate sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
              <TextField
                label={t('register.name_label')}
                type="text"
                variant="outlined"
                fullWidth
                error={!!errors.fullName}
                helperText={errors.fullName?.message}
                disabled={isSubmitting}
                {...register('fullName', { required: t('register.error_fill_fields') })}
                slotProps={{ inputLabel: { style: { color: 'text.secondary' } } }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    bgcolor: (theme) => theme.palette.mode === 'dark' ? '#0a0e14' : 'background.default',
                    color: 'text.primary',
                    '& fieldset': { borderColor: 'divider' },
                    '&:hover fieldset': { borderColor: 'text.secondary' },
                    '&.Mui-focused fieldset': { borderColor: 'primary.main' },
                  },
                }}
              />

              <TextField
                label={t('register.email_label')}
                type="email"
                variant="outlined"
                fullWidth
                error={!!errors.emailAddress}
                helperText={errors.emailAddress?.message}
                disabled={isSubmitting}
                {...register('emailAddress', { required: t('register.error_fill_fields') })}
                slotProps={{ inputLabel: { style: { color: 'text.secondary' } } }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    bgcolor: (theme) => theme.palette.mode === 'dark' ? '#0a0e14' : 'background.default',
                    color: 'text.primary',
                    '& fieldset': { borderColor: 'divider' },
                    '&:hover fieldset': { borderColor: 'text.secondary' },
                    '&.Mui-focused fieldset': { borderColor: 'primary.main' },
                  },
                }}
              />

              <TextField
                label={t('register.password_label')}
                type="password"
                variant="outlined"
                fullWidth
                error={!!errors.passwordPlain}
                helperText={errors.passwordPlain?.message}
                disabled={isSubmitting}
                {...register('passwordPlain', {
                  required: t('register.error_fill_fields'),
                  minLength: {
                    value: 6,
                    message: t('register.error_password_length')
                  }
                })}
                slotProps={{ inputLabel: { style: { color: 'text.secondary' } } }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    bgcolor: (theme) => theme.palette.mode === 'dark' ? '#0a0e14' : 'background.default',
                    color: 'text.primary',
                    '& fieldset': { borderColor: 'divider' },
                    '&:hover fieldset': { borderColor: 'text.secondary' },
                    '&.Mui-focused fieldset': { borderColor: 'primary.main' },
                  },
                }}
              />

              <Button
                type="submit"
                variant="contained"
                size="large"
                disabled={isSubmitting}
                sx={{
                  bgcolor: 'primary.main',
                  color: '#ffffff',
                  fontWeight: 700,
                  py: 1.5,
                  mt: 1,
                  borderRadius: '10px',
                  '&:hover': { bgcolor: 'primary.dark' },
                }}
              >
                {isSubmitting ? (
                  <CircularProgress size={24} sx={{ color: '#ffffff' }} />
                ) : (
                  t('register.btn')
                )}
              </Button>
            </Box>

            <Box sx={{ mt: 3, textAlign: 'center' }}>
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                {t('register.has_account')}{' '}
                <Link to="/login" style={{ color: '#6366F1', fontWeight: 600, textDecoration: 'none' }}>
                  {t('register.login_link')}
                </Link>
              </Typography>
            </Box>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
};

export default RegisterPage;
