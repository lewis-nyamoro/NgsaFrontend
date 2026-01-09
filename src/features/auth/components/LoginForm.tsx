'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Box,
  TextField,
  Button,
  Checkbox,
  FormControlLabel,
  Typography,
  Alert,
  InputAdornment,
  IconButton,
  Divider,
  Stack,
  CircularProgress,
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  Person,
  Lock,
  Google,
  Facebook,
} from '@mui/icons-material';
import Link from 'next/link';
import { useAuth } from '../hooks/useAuth';
import { LoginRequest, LoginRequestSchema } from '../types';
import { ROUTES } from '@/core/constants';

// ============================================
// COMPONENT
// ============================================

export function LoginForm() {
  const { login, isLoggingIn, error, clearError } = useAuth();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginRequest>({
    resolver: zodResolver(LoginRequestSchema),
    defaultValues: {
      login: '',
      password: '',
      rememberMe: false,
    },
  });

  const onSubmit = async (data: LoginRequest) => {
    clearError();
    try {
      await login(data);
    } catch {
      // Error is handled by useAuth hook
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
      {/* Error Alert */}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={clearError}>
          {error}
        </Alert>
      )}

      {/* Social Login */}
      <Stack direction="row" spacing={2} sx={{ mb: 3 }}>
        <Button
          fullWidth
          variant="outlined"
          startIcon={<Google />}
          sx={{
            py: 1.5,
            borderColor: 'divider',
            color: 'text.primary',
            '&:hover': {
              borderColor: 'primary.main',
              bgcolor: 'action.hover',
            },
          }}
        >
          Google
        </Button>
        <Button
          fullWidth
          variant="outlined"
          startIcon={<Facebook />}
          sx={{
            py: 1.5,
            borderColor: 'divider',
            color: 'text.primary',
            '&:hover': {
              borderColor: 'primary.main',
              bgcolor: 'action.hover',
            },
          }}
        >
          Facebook
        </Button>
      </Stack>

      {/* Divider */}
      <Divider sx={{ my: 3 }}>
        <Typography variant="body2" color="text.secondary">
          ou avec identifiant
        </Typography>
      </Divider>

      {/* Login Field */}
      <TextField
        {...register('login')}
        fullWidth
        label="Identifiant"
        autoComplete="username"
        error={!!errors.login}
        helperText={errors.login?.message}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <Person color="action" />
            </InputAdornment>
          ),
        }}
        sx={{ mb: 2.5 }}
      />

      {/* Password Field */}
      <TextField
        {...register('password')}
        fullWidth
        label="Mot de passe"
        type={showPassword ? 'text' : 'password'}
        autoComplete="current-password"
        error={!!errors.password}
        helperText={errors.password?.message}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <Lock color="action" />
            </InputAdornment>
          ),
          endAdornment: (
            <InputAdornment position="end">
              <IconButton
                onClick={() => setShowPassword(!showPassword)}
                edge="end"
                aria-label={showPassword ? 'Masquer' : 'Afficher'}
              >
                {showPassword ? <VisibilityOff /> : <Visibility />}
              </IconButton>
            </InputAdornment>
          ),
        }}
        sx={{ mb: 2 }}
      />

      {/* Remember Me & Forgot Password */}
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        sx={{ mb: 3 }}
      >
        <FormControlLabel
          control={
            <Checkbox
              {...register('rememberMe')}
              size="small"
              color="primary"
            />
          }
          label={
            <Typography variant="body2" color="text.secondary">
              Se souvenir de moi
            </Typography>
          }
        />
        <Link href={ROUTES.forgotPassword} passHref legacyBehavior>
          <Typography
            component="a"
            variant="body2"
            color="primary"
            sx={{
              textDecoration: 'none',
              '&:hover': { textDecoration: 'underline' },
            }}
          >
            Mot de passe oublié ?
          </Typography>
        </Link>
      </Stack>

      {/* Submit Button */}
      <Button
        type="submit"
        fullWidth
        variant="contained"
        size="large"
        disabled={isLoggingIn}
        sx={{
          py: 1.5,
          mb: 3,
          fontWeight: 600,
        }}
      >
        {isLoggingIn ? (
          <CircularProgress size={24} color="inherit" />
        ) : (
          'Se connecter'
        )}
      </Button>

      {/* Sign Up Link */}
      <Typography variant="body2" textAlign="center" color="text.secondary">
        Pas encore de compte ?{' '}
        <Link href={ROUTES.register} passHref legacyBehavior>
          <Typography
            component="a"
            variant="body2"
            color="primary"
            fontWeight={600}
            sx={{
              textDecoration: 'none',
              '&:hover': { textDecoration: 'underline' },
            }}
          >
            Créer un compte
          </Typography>
        </Link>
      </Typography>
    </Box>
  );
}
