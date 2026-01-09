/**
 * @fileoverview Tabs Navigation Component
 * Reusable tabs for filtering content
 */

'use client';

import { Box, Tabs, Tab, Badge } from '@mui/material';

// ============================================
// TYPES
// ============================================

export interface TabItem {
  label: string;
  value: string | number;
  count?: number;
  icon?: React.ReactElement;
}

export interface TabsNavigationProps {
  tabs: TabItem[];
  value: string | number;
  onChange: (value: string | number) => void;
  variant?: 'standard' | 'scrollable' | 'fullWidth';
}

// ============================================
// COMPONENT
// ============================================

export function TabsNavigation({
  tabs,
  value,
  onChange,
  variant = 'standard',
}: TabsNavigationProps) {
  return (
    <Box sx={{ px: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
      <Tabs
        value={value}
        onChange={(_, newValue) => onChange(newValue)}
        variant={variant}
      >
        {tabs.map((tab) => (
          <Tab
            key={tab.value}
            value={tab.value}
            label={
              tab.count !== undefined ? (
                <Badge badgeContent={tab.count} color="primary" max={99}>
                  {tab.label}
                </Badge>
              ) : (
                tab.label
              )
            }
            icon={tab.icon}
            iconPosition="start"
          />
        ))}
      </Tabs>
    </Box>
  );
}
