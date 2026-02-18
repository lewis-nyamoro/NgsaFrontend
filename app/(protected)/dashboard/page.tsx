'use client';

import {
  Paper,
  Typography,
  Box,
  CircularProgress,
  Avatar,
  Chip,
  LinearProgress,
  Stack,
  Card,
  CardContent,
  IconButton,
  Button,
  Tabs,
  Tab,
  Collapse,
  useTheme,
  alpha,
} from '@mui/material';
import { motion } from 'framer-motion';
import { PageTransition } from '@/components/animations/PageTransition';
import { FadeIn } from '@/components/animations/FadeIn';
import { StaggerContainer, StaggerItem } from '@/components/animations/StaggerContainer';
import { StatsGridSkeleton, ChartSkeleton } from '@/components/animations/SkeletonLoader';
import {
  TrendingUp,
  TrendingDown,
  Assignment,
  People,
  AttachMoney,
  Warning,
  Email,
  Folder,
  CheckCircle,
  MoreVert,
  ArrowForward,
  Schedule,
  Business,
  AccountBalance,
} from '@mui/icons-material';
import { useDashboard, useHealthScore } from '@/hooks/useDashboard';
import { useDisplayMode } from '@/hooks/useDisplayMode';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { useState } from 'react';

// ============================================================================
// TYPES
// ============================================================================
interface KpiData {
  title: string;
  value: string | number;
  change?: number;
  changeLabel?: string;
  icon: React.ReactNode;
  color: string;
  bgColor: string;
}

interface ProjectData {
  name: string;
  progress: number;
  status: 'En cours' | 'Terminé' | 'En retard';
  dueDate: string;
  team: number;
}

interface ActivityData {
  id: number;
  title: string;
  time: string;
  type: 'task' | 'meeting' | 'mail' | 'alert';
  user?: string;
}

// ============================================================================
// COMPOSANTS INTERNES
// ============================================================================

// Carte KPI Premium avec animation
function KpiCard({ data, index = 0 }: { data: KpiData; index?: number }) {
  const isPositive = data.change && data.change > 0;
  const isNegative = data.change && data.change < 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.1, ease: [0.25, 0.46, 0.45, 0.94] }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      whileTap={{ scale: 0.98 }}
    >
      <Paper
        sx={{
          p: 3,
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          gap: 2,
          cursor: 'pointer',
          transition: 'box-shadow 0.2s ease-out',
          '&:hover': {
            boxShadow: '0 12px 32px rgba(0,0,0,0.1)',
          },
        }}
      >
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Avatar
            sx={{
              width: 48,
              height: 48,
              bgcolor: data.bgColor,
              borderRadius: 2,
            }}
          >
            <Box sx={{ color: data.color }}>{data.icon}</Box>
          </Avatar>
          {data.change !== undefined && (
            <Chip
              size="small"
              icon={isPositive ? <TrendingUp sx={{ fontSize: 14 }} /> : isNegative ? <TrendingDown sx={{ fontSize: 14 }} /> : undefined}
              label={`${isPositive ? '+' : ''}${data.change}%`}
              sx={{
                bgcolor: isPositive ? 'success.light' : isNegative ? 'error.light' : 'grey.200',
                color: isPositive ? 'success.dark' : isNegative ? 'error.dark' : 'grey.700',
                fontWeight: 600,
                fontSize: '0.75rem',
                '& .MuiChip-icon': {
                  color: 'inherit',
                },
              }}
            />
          )}
        </Box>

        <Box>
          <Typography variant="h4" fontWeight={600} sx={{ mb: 0.5 }}>
            {data.value}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {data.title}
          </Typography>
          {data.changeLabel && (
            <Typography variant="caption" color="text.secondary">
              {data.changeLabel}
            </Typography>
          )}
        </Box>
      </Paper>
    </motion.div>
  );
}

// Section Header
function SectionHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: React.ReactNode }) {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3 }}>
      <Box>
        <Typography variant="h5" fontWeight={600} sx={{ mb: 0.5 }}>
          {title}
        </Typography>
        {subtitle && (
          <Typography variant="body2" color="text.secondary">
            {subtitle}
          </Typography>
        )}
      </Box>
      {action}
    </Box>
  );
}

// Carte Graphique
function ChartCard({ title, subtitle, children, action }: { title: string; subtitle?: string; children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <Paper sx={{ p: 3, height: '100%' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3 }}>
        <Box>
          <Typography variant="h6" fontWeight={600}>
            {title}
          </Typography>
          {subtitle && (
            <Typography variant="body2" color="text.secondary">
              {subtitle}
            </Typography>
          )}
        </Box>
        {action || (
          <IconButton size="small">
            <MoreVert fontSize="small" />
          </IconButton>
        )}
      </Box>
      {children}
    </Paper>
  );
}

// Carte Projet
function ProjectItem({ project }: { project: ProjectData }) {
  const theme = useTheme();
  const statusColors = {
    'En cours': { bg: 'info.light', text: 'info.dark' },
    'Terminé': { bg: 'success.light', text: 'success.dark' },
    'En retard': { bg: 'error.light', text: 'error.dark' },
  };

  return (
    <Box
      sx={{
        p: 2,
        borderRadius: 2,
        bgcolor: alpha(theme.palette.background.default, 0.6),
        mb: 2,
        '&:last-child': { mb: 0 },
        '&:hover': { bgcolor: alpha(theme.palette.action.hover, 0.08) },
        transition: 'background-color 0.2s',
      }}
    >
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
        <Typography variant="subtitle2" fontWeight={600}>
          {project.name}
        </Typography>
        <Chip
          size="small"
          label={project.status}
          sx={{
            bgcolor: statusColors[project.status].bg,
            color: statusColors[project.status].text,
            fontWeight: 500,
            fontSize: '0.7rem',
          }}
        />
      </Box>

      <Box sx={{ mb: 1.5 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
          <Typography variant="caption" color="text.secondary">
            Progression
          </Typography>
          <Typography variant="caption" fontWeight={600}>
            {project.progress}%
          </Typography>
        </Box>
        <LinearProgress
          variant="determinate"
          value={project.progress}
          sx={{
            height: 6,
            borderRadius: 3,
            bgcolor: alpha(theme.palette.divider, 0.3),
            '& .MuiLinearProgress-bar': {
              borderRadius: 3,
              bgcolor: project.progress === 100 ? 'success.main' : 'primary.main',
            },
          }}
        />
      </Box>

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <Schedule sx={{ fontSize: 14, color: 'text.secondary' }} />
          <Typography variant="caption" color="text.secondary">
            {project.dueDate}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <People sx={{ fontSize: 14, color: 'text.secondary' }} />
          <Typography variant="caption" color="text.secondary">
            {project.team}
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}

// Élément Activité
function ActivityItem({ activity }: { activity: ActivityData }) {
  const theme = useTheme();
  const typeIcons = {
    task: <CheckCircle sx={{ fontSize: 18 }} />,
    meeting: <People sx={{ fontSize: 18 }} />,
    mail: <Email sx={{ fontSize: 18 }} />,
    alert: <Warning sx={{ fontSize: 18 }} />,
  };

  const typeColorMap = {
    task: theme.palette.success.main,
    meeting: theme.palette.info.main,
    mail: theme.palette.primary.main,
    alert: theme.palette.warning.main,
  };

  const activityColor = typeColorMap[activity.type];

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 2,
        py: 1.5,
        borderBottom: '1px solid',
        borderColor: 'divider',
        '&:last-child': { borderBottom: 'none' },
      }}
    >
      <Avatar
        sx={{
          width: 36,
          height: 36,
          bgcolor: alpha(activityColor, 0.12),
          color: activityColor,
        }}
      >
        {typeIcons[activity.type]}
      </Avatar>
      <Box sx={{ flex: 1 }}>
        <Typography variant="body2" fontWeight={500}>
          {activity.title}
        </Typography>
        {activity.user && (
          <Typography variant="caption" color="text.secondary">
            par {activity.user}
          </Typography>
        )}
      </Box>
      <Typography variant="caption" color="text.secondary">
        {activity.time}
      </Typography>
    </Box>
  );
}

// Score de Santé
function HealthScore({ score, details }: { score: number; details?: Record<string, number> }) {
  const theme = useTheme();
  const getScoreColor = (s: number) => {
    if (s >= 80) return 'success.main';
    if (s >= 60) return 'warning.main';
    return 'error.main';
  };

  return (
    <Paper
      sx={{
        p: 4,
        mb: 3,
        background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
        color: 'white',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <Box
        sx={{
          position: 'absolute',
          top: -60,
          right: -60,
          width: 200,
          height: 200,
          borderRadius: '50%',
          bgcolor: 'rgba(255,255,255,0.1)',
        }}
      />
      <Box
        sx={{
          position: 'absolute',
          bottom: -40,
          left: -40,
          width: 120,
          height: 120,
          borderRadius: '50%',
          bgcolor: 'rgba(255,255,255,0.05)',
        }}
      />

      <Box sx={{ position: 'relative', zIndex: 1 }}>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
            gap: 4,
            alignItems: 'center',
          }}
        >
          <Box>
            <Typography variant="subtitle1" sx={{ opacity: 0.9, mb: 1 }}>
              Score de Santé de l'Entreprise
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
              <Typography variant="h1" fontWeight={700}>
                {score}
              </Typography>
              <Typography variant="h4" sx={{ opacity: 0.7 }}>
                /100
              </Typography>
            </Box>
            <Typography variant="body2" sx={{ opacity: 0.8, mt: 1 }}>
              {score >= 80 ? '✨ Excellente performance' : score >= 60 ? '📈 Performance correcte' : '⚠️ Attention requise'}
            </Typography>
          </Box>

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, 1fr)',
              gap: 2,
            }}
          >
            {[
              { label: 'Financier', value: details?.financial ?? 90, icon: '💰' },
              { label: 'Opérationnel', value: details?.operational ?? 85, icon: '⚙️' },
              { label: 'RH', value: details?.hr ?? 80, icon: '👥' },
              { label: 'Conformité', value: details?.compliance ?? 85, icon: '📋' },
            ].map((item) => (
              <Box
                key={item.label}
                sx={{
                  p: 2,
                  bgcolor: 'rgba(255,255,255,0.15)',
                  borderRadius: 2,
                  textAlign: 'center',
                }}
              >
                <Typography variant="h5" fontWeight={600}>
                  {item.value}%
                </Typography>
                <Typography variant="caption" sx={{ opacity: 0.9 }}>
                  {item.icon} {item.label}
                </Typography>
              </Box>
            ))}
          </Box>
        </Box>
      </Box>
    </Paper>
  );
}

// ============================================================================
// PAGE PRINCIPALE
// ============================================================================
export default function DashboardPage() {
  const theme = useTheme();
  const { dashboardData, isLoading } = useDashboard();
  const { healthScore } = useHealthScore();
  const { isEssential } = useDisplayMode();
  const [activeTab, setActiveTab] = useState(0);

  // Données KPI
  const kpiData: KpiData[] = [
    {
      title: "Chiffre d'Affaires",
      value: dashboardData?.dailyRevenue || '2.5M FCFA',
      change: 12.5,
      changeLabel: 'vs mois dernier',
      icon: <AttachMoney />,
      color: theme.palette.success.main,
      bgColor: alpha(theme.palette.success.main, 0.08),
    },
    {
      title: 'Tâches Actives',
      value: dashboardData?.activeTasks || 24,
      change: -5,
      changeLabel: '8 urgentes',
      icon: <Assignment />,
      color: theme.palette.primary.main,
      bgColor: alpha(theme.palette.primary.main, 0.08),
    },
    {
      title: 'Employés Présents',
      value: dashboardData?.activeEmployees || 45,
      change: 0,
      changeLabel: '100% présence',
      icon: <People />,
      color: theme.palette.secondary.main,
      bgColor: alpha(theme.palette.secondary.main, 0.08),
    },
    {
      title: 'Alertes',
      value: dashboardData?.alerts || 3,
      changeLabel: '2 critiques',
      icon: <Warning />,
      color: theme.palette.error.main,
      bgColor: alpha(theme.palette.error.main, 0.08),
    },
  ];

  // Données graphiques
  const revenueData = [
    { mois: 'Jan', ca: 4.0, objectif: 3.5 },
    { mois: 'Fév', ca: 3.0, objectif: 3.5 },
    { mois: 'Mar', ca: 5.0, objectif: 4.0 },
    { mois: 'Avr', ca: 4.5, objectif: 4.0 },
    { mois: 'Mai', ca: 6.0, objectif: 5.0 },
    { mois: 'Juin', ca: 5.5, objectif: 5.0 },
  ];

  const tasksData = [
    { name: 'Terminées', value: 45, color: theme.palette.success.main },
    { name: 'En cours', value: 12, color: theme.palette.primary.main },
    { name: 'En attente', value: 8, color: theme.palette.secondary.main },
    { name: 'Annulées', value: 3, color: theme.palette.error.main },
  ];

  const projectsData: ProjectData[] = [
    { name: 'Refonte Site Web', progress: 85, status: 'En cours', dueDate: '15 Déc', team: 4 },
    { name: 'App Mobile v2', progress: 60, status: 'En cours', dueDate: '20 Déc', team: 6 },
    { name: 'Migration Cloud', progress: 40, status: 'En retard', dueDate: '10 Déc', team: 3 },
    { name: 'Audit Sécurité', progress: 100, status: 'Terminé', dueDate: '05 Déc', team: 2 },
  ];

  const activitiesData: ActivityData[] = [
    { id: 1, title: 'Réunion équipe produit', time: '09:00', type: 'meeting', user: 'Marie L.' },
    { id: 2, title: 'Validation budget Q4', time: '11:30', type: 'task', user: 'Jean D.' },
    { id: 3, title: 'Nouveau courrier reçu', time: '14:00', type: 'mail' },
    { id: 4, title: 'Alerte stock faible', time: '15:45', type: 'alert' },
    { id: 5, title: 'Rapport RH généré', time: '16:30', type: 'task', user: 'Sophie M.' },
  ];

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <CircularProgress size={48} />
      </Box>
    );
  }

  return (
    <Box sx={{ p: { xs: 2, md: 3 }, maxWidth: 1600, mx: 'auto' }}>
      {/* Header */}
      <SectionHeader
        title="Dashboard"
        subtitle="Bienvenue ! Voici un aperçu de votre entreprise"
        action={
          <Button variant="contained" size="small" endIcon={<ArrowForward />}>
            Voir les rapports
          </Button>
        }
      />

      {/* Score de Santé */}
      {healthScore && <HealthScore score={healthScore.score} details={healthScore.details} />}

      {/* KPIs */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' },
          gap: 3,
          mb: 3,
        }}
      >
        {kpiData.map((kpi, index) => (
          <KpiCard key={index} data={kpi} index={index} />
        ))}
      </Box>

      {/* Graphiques principaux - Hidden in Essential mode */}
      <Collapse in={!isEssential} timeout={300}>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', lg: '2fr 1fr' },
            gap: 3,
            mb: 3,
          }}
        >
          {/* Graphique CA */}
          <ChartCard title="Évolution du Chiffre d'Affaires" subtitle="Comparaison CA vs Objectifs (en millions FCFA)">
            <ResponsiveContainer width="100%" height={320}>
              <AreaChart data={revenueData}>
                <defs>
                  <linearGradient id="colorCa" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={theme.palette.primary.main} stopOpacity={0.3} />
                    <stop offset="95%" stopColor={theme.palette.primary.main} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={theme.palette.divider} />
                <XAxis dataKey="mois" stroke={theme.palette.text.secondary} fontSize={12} />
                <YAxis stroke={theme.palette.text.secondary} fontSize={12} tickFormatter={(v) => `${v}M`} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: theme.palette.background.paper,
                    border: `1px solid ${theme.palette.divider}`,
                    borderRadius: 8,
                    boxShadow: theme.palette.mode === 'dark'
                      ? '0 4px 12px rgba(0,0,0,0.4)'
                      : '0 4px 12px rgba(0,0,0,0.1)',
                    color: theme.palette.text.primary,
                  }}
                  formatter={(value: number) => [`${value}M FCFA`, '']}
                />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="ca"
                  stroke={theme.palette.primary.main}
                  fill="url(#colorCa)"
                  strokeWidth={3}
                  name="CA Réalisé"
                />
                <Area
                  type="monotone"
                  dataKey="objectif"
                  stroke={theme.palette.secondary.main}
                  fill="transparent"
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  name="Objectif"
                />
              </AreaChart>
            </ResponsiveContainer>
          </ChartCard>

          {/* Graphique Tâches */}
          <ChartCard title="Répartition des Tâches">
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={tasksData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {tasksData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <Stack spacing={1} sx={{ mt: 2 }}>
              {tasksData.map((item, index) => (
                <Box key={index} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: item.color }} />
                    <Typography variant="body2">{item.name}</Typography>
                  </Box>
                  <Typography variant="body2" fontWeight={600}>
                    {item.value}
                  </Typography>
                </Box>
              ))}
            </Stack>
          </ChartCard>
        </Box>
      </Collapse>

      {/* Projets et Activités - Hidden in Essential mode */}
      <Collapse in={!isEssential} timeout={300}>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)' },
            gap: 3,
          }}
        >
          {/* Projets */}
          <ChartCard
            title="Projets en Cours"
            subtitle={`${projectsData.length} projets actifs`}
            action={
              <Button size="small" endIcon={<ArrowForward />}>
                Voir tout
              </Button>
            }
          >
            {projectsData.map((project, index) => (
              <ProjectItem key={index} project={project} />
            ))}
          </ChartCard>

          {/* Activités */}
          <ChartCard title="Activités Récentes" subtitle="Aujourd'hui">
            {activitiesData.map((activity) => (
              <ActivityItem key={activity.id} activity={activity} />
            ))}
            <Button fullWidth sx={{ mt: 2 }} endIcon={<ArrowForward />}>
              Voir toutes les activités
            </Button>
          </ChartCard>
        </Box>
      </Collapse>

      {/* Essential Mode: Quick Actions */}
      {isEssential && (
        <Paper sx={{ p: 3, mt: 2 }}>
          <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
            Actions Rapides
          </Typography>
          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
            <Button variant="outlined" startIcon={<Assignment />}>
              Nouvelle Tâche
            </Button>
            <Button variant="outlined" startIcon={<Folder />}>
              Ajouter Document
            </Button>
            <Button variant="outlined" startIcon={<AttachMoney />}>
              Saisir Mouvement
            </Button>
          </Box>
        </Paper>
      )}
    </Box>
  );
}
