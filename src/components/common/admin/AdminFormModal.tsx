/**
 * @fileoverview Admin Form Modal Component
 * Generic modal for create/edit forms in administration
 */

'use client';

import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  IconButton,
  Box,
  useMediaQuery,
  useTheme,
  Fade,
  Slide,
  CircularProgress,
  Backdrop,
} from '@mui/material';
import { Close } from '@mui/icons-material';
import { TransitionProps } from '@mui/material/transitions';
import { forwardRef } from 'react';

const SlideTransition = forwardRef(function Transition(
  props: TransitionProps & {
    children: React.ReactElement<any, any>;
  },
  ref: React.Ref<unknown>,
) {
  return <Slide direction="up" ref={ref} {...props} />;
});

export interface AdminFormModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: () => void;
  title: string;
  children: React.ReactNode;
  submitLabel?: string;
  cancelLabel?: string;
  isSubmitting?: boolean;
  maxWidth?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
}

export function AdminFormModal({
  open,
  onClose,
  onSubmit,
  title,
  children,
  submitLabel = 'Enregistrer',
  cancelLabel = 'Annuler',
  isSubmitting = false,
  maxWidth = 'sm',
}: AdminFormModalProps) {
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down('sm'));

  return (
    <Dialog
      open={open}
      onClose={isSubmitting ? undefined : onClose}
      maxWidth={maxWidth}
      fullWidth
      fullScreen={fullScreen}
      TransitionComponent={SlideTransition}
      transitionDuration={300}
    >
      <DialogTitle
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          pb: 2,
        }}
      >
        {title}
        <IconButton
          edge="end"
          onClick={onClose}
          disabled={isSubmitting}
          sx={{ 
            ml: 2,
            transition: 'all 0.2s',
            '&:hover:not(:disabled)': {
              transform: 'rotate(90deg)',
            },
          }}
        >
          <Close />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers>
        <Box sx={{ pt: 2, position: 'relative' }}>
          {children}
          {isSubmitting && (
            <Backdrop
              open={isSubmitting}
              sx={{
                position: 'absolute',
                zIndex: (theme) => theme.zIndex.drawer + 1,
                bgcolor: 'rgba(255, 255, 255, 0.7)',
                backdropFilter: 'blur(2px)',
              }}
            >
              <CircularProgress />
            </Backdrop>
          )}
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2, gap: 1 }}>
        <Button 
          onClick={onClose} 
          disabled={isSubmitting}
          sx={{
            transition: 'all 0.2s',
            '&:hover:not(:disabled)': {
              transform: 'translateY(-2px)',
            },
          }}
        >
          {cancelLabel}
        </Button>
        <Button
          onClick={onSubmit}
          variant="contained"
          disabled={isSubmitting}
          startIcon={isSubmitting ? <CircularProgress size={16} color="inherit" /> : undefined}
          sx={{
            transition: 'all 0.2s',
            '&:hover:not(:disabled)': {
              transform: 'translateY(-2px)',
              boxShadow: 4,
            },
          }}
        >
          {isSubmitting ? 'Enregistrement...' : submitLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
