'use client';

import { useState, ReactNode } from 'react';
import { Box, Toolbar } from '@mui/material';
import Sidebar from './Sidebar';
import Header from './Header';
import Footer from './Footer';

interface MainLayoutProps {
  children: ReactNode;
}

export default function MainLayout({ children }: MainLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const handleToggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar open={sidebarOpen} onToggle={handleToggleSidebar} />
      
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
          minHeight: '100vh',
        }}
      >
        <Header sidebarOpen={sidebarOpen} onToggleSidebar={handleToggleSidebar} />
        
        <Toolbar /> {/* Spacer for fixed AppBar */}
        
        <Box
          sx={{
            flexGrow: 1,
            p: { xs: 1.5, sm: 2, md: 3 },
            backgroundColor: (theme) => theme.palette.background.default,
            overflow: 'hidden',
          }}
        >
          {children}
        </Box>
        
        <Footer />
      </Box>
    </Box>
  );
}
