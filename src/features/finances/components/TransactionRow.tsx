/**
 * @fileoverview Transaction Row Component
 * Table row for transaction display
 */

'use client';

import { TableRow, TableCell, Box, Typography, Chip, IconButton, Avatar } from '@mui/material';
import { MoreVert, ArrowUpward, ArrowDownward, SwapHoriz } from '@mui/icons-material';
import { Transaction, transactionTypeConfig, transactionStatusConfig, formatCurrency } from '../types';

// ============================================
// TYPES
// ============================================

export interface TransactionRowProps {
  transaction: Transaction;
  onView?: (transaction: Transaction) => void;
  onMenuOpen?: (event: React.MouseEvent<HTMLElement>, transaction: Transaction) => void;
}

// ============================================
// COMPONENT
// ============================================

export function TransactionRow({ transaction, onView, onMenuOpen }: TransactionRowProps) {
  const typeConfig = transactionTypeConfig[transaction.type];
  const statusConfig = transactionStatusConfig[transaction.status];

  const getIcon = () => {
    switch (transaction.type) {
      case 'entree':
        return <ArrowDownward sx={{ fontSize: 18, color: 'success.main' }} />;
      case 'sortie':
        return <ArrowUpward sx={{ fontSize: 18, color: 'error.main' }} />;
      case 'transfert':
        return <SwapHoriz sx={{ fontSize: 18, color: 'info.main' }} />;
    }
  };

  return (
    <TableRow
      hover
      onClick={() => onView?.(transaction)}
      sx={{
        cursor: onView ? 'pointer' : 'default',
        '&:hover': { bgcolor: 'grey.50' },
      }}
    >
      <TableCell>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Avatar
            sx={{
              width: 36,
              height: 36,
              bgcolor: `${typeConfig.color}15`,
            }}
          >
            {getIcon()}
          </Avatar>
          <Box>
            <Typography variant="body2" fontWeight={500}>
              {transaction.reference}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {transaction.caisseName}
            </Typography>
          </Box>
        </Box>
      </TableCell>
      <TableCell>
        <Typography variant="body2" noWrap sx={{ maxWidth: 200 }}>
          {transaction.description}
        </Typography>
        {transaction.categorie && (
          <Chip
            size="small"
            label={transaction.categorie}
            sx={{ height: 18, fontSize: '0.6rem', mt: 0.5 }}
          />
        )}
      </TableCell>
      <TableCell>
        <Typography
          variant="body2"
          fontWeight={600}
          color={transaction.type === 'entree' ? 'success.main' : transaction.type === 'sortie' ? 'error.main' : 'info.main'}
        >
          {typeConfig.sign} {formatCurrency(transaction.montant, transaction.devise)}
        </Typography>
      </TableCell>
      <TableCell>
        <Typography variant="body2" color="text.secondary">
          {transaction.date}
        </Typography>
      </TableCell>
      <TableCell>
        <Chip
          size="small"
          label={statusConfig.label}
          sx={{
            bgcolor: statusConfig.bg,
            color: statusConfig.color,
            fontWeight: 500,
            fontSize: '0.7rem',
          }}
        />
      </TableCell>
      <TableCell align="right" onClick={(e) => e.stopPropagation()}>
        {onMenuOpen && (
          <IconButton size="small" onClick={(e) => onMenuOpen(e, transaction)}>
            <MoreVert fontSize="small" />
          </IconButton>
        )}
      </TableCell>
    </TableRow>
  );
}
