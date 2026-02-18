'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Box,
  Container,
  Typography,
  Button,
  Paper,
  Grid,
  Avatar,
  Card,
  CardContent,
  Chip,
  alpha,
  useTheme,
  IconButton,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from '@mui/material';
import {
  AutoAwesome,
  Campaign,
  TrendingUp,
  Support,
  Handshake,
  People,
  Assignment,
  AccountBalance,
  Savings,
  Computer,
  Folder,
  Groups,
  Gavel,
  Email,
  WhatsApp,
  Tv,
  Dashboard,
  CheckCircle,
  ArrowForward,
  Business,
  Speed,
  Security,
  CloudDone,
  ExpandMore,
  Menu,
  Close,
} from '@mui/icons-material';

const aiCapabilities = [
  { icon: <Campaign />, title: 'Marketing Digital', description: 'Notoriété et présence en ligne automatisée', color: '#8B3A2F' },
  { icon: <TrendingUp />, title: 'Prospection', description: 'Recherche de prospects, marchés et clients', color: '#B45309' },
  { icon: <Support />, title: 'Service Client', description: 'SAV et support client 24/7', color: '#8B3A2F' },
  { icon: <Handshake />, title: 'Partenariats', description: 'Recherche de partenariats stratégiques', color: '#B45309' },
  { icon: <People />, title: 'Ressources Humaines', description: 'Recrutement et gestion RH complète', color: '#8B3A2F' },
  { icon: <Assignment />, title: 'Gestion de Projets', description: 'Pilotage et respect des délais', color: '#B45309' },
  { icon: <AccountBalance />, title: 'Contrôle Financier', description: 'Détection d\'anomalies économiques', color: '#8B3A2F' },
  { icon: <Savings />, title: 'Épargne & Stocks', description: 'Mise en épargne et contrôle des stocks', color: '#B45309' },
  { icon: <Computer />, title: 'Parc Informatique', description: 'Monitoring de votre infrastructure IT', color: '#6C7A86' },
  { icon: <Folder />, title: 'Archivage', description: 'Archivage numérique de documents', color: '#8B3A2F' },
  { icon: <Groups />, title: 'Pilotage d\'Équipes', description: 'Assistance au management', color: '#B45309' },
  { icon: <Gavel />, title: 'Suivi Administratif', description: 'Conformité fiscale et administrative', color: '#8B3A2F' },
];

const communicationChannels = [
  { icon: <Email />, title: 'Emails Professionnels', description: 'Communication formelle et traçable', color: '#8B3A2F' },
  { icon: <WhatsApp />, title: 'WhatsApp Business', description: 'Messagerie instantanée', color: '#10B981' },
  { icon: <Tv />, title: 'Totem Géant', description: 'Affichage en temps réel pour les équipes', color: '#B45309' },
  { icon: <Dashboard />, title: 'Dashboard Personnel', description: 'Tableau de bord personnalisé', color: '#8B3A2F' },
];

const features = [
  { icon: <Speed />, title: 'Déploiement Rapide', description: 'Opérationnel en moins de 24h' },
  { icon: <Security />, title: 'Sécurité Maximale', description: 'Données cryptées et conformes RGPD' },
  { icon: <CloudDone />, title: '100% Cloud', description: 'Accessible partout, tout le temps' },
  { icon: <AutoAwesome />, title: 'IA Avancée', description: 'Automatisation intelligente' },
];

const faqs = [
  {
    question: 'Qu\'est-ce que NYAMORO ?',
    answer: 'NYAMORO est une plateforme de gestion autonome par IA qui centralise tous les aspects de votre entreprise : marketing, finances, RH, projets, et bien plus. Notre IA vous assiste 24/7 pour optimiser vos opérations.',
  },
  {
    question: 'Comment l\'IA peut-elle aider mon entreprise ?',
    answer: 'Notre IA analyse en temps réel vos données, détecte les anomalies, suggère des actions, automatise les tâches répétitives et vous alerte sur les opportunités ou problèmes. Elle apprend de vos processus pour s\'améliorer continuellement.',
  },
  {
    question: 'Combien de temps faut-il pour démarrer ?',
    answer: 'L\'inscription prend 10 minutes. Après validation, vous êtes guidé étape par étape pour configurer votre entreprise. La plupart de nos clients sont opérationnels en moins de 24 heures.',
  },
  {
    question: 'Mes données sont-elles sécurisées ?',
    answer: 'Absolument. Nous utilisons un cryptage de niveau bancaire, des serveurs sécurisés et sommes conformes aux normes internationales de protection des données. Vos informations ne sont jamais partagées.',
  },
  {
    question: 'Quel est le coût ?',
    answer: 'Nous proposons plusieurs formules adaptées à la taille de votre entreprise. Contactez-nous pour un devis personnalisé. Une période d\'essai gratuite est disponible.',
  },
];

export default function LandingPage() {
  const router = useRouter();
  const theme = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <Box sx={{ bgcolor: 'background.default' }}>
      {/* Header / Navigation */}
      <Box
        sx={{
          position: 'sticky',
          top: 0,
          zIndex: 1000,
          bgcolor: 'background.paper',
          borderBottom: '1px solid',
          borderColor: 'divider',
          backdropFilter: 'blur(8px)',
        }}
      >
        <Container maxWidth="lg">
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              py: 2,
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Avatar sx={{ bgcolor: 'primary.main', width: 40, height: 40 }}>
                <AutoAwesome />
              </Avatar>
              <Typography variant="h5" fontWeight={800} color="primary">
                NYAMORO
              </Typography>
            </Box>

            <Box sx={{ display: { xs: 'none', md: 'flex' }, gap: 3 }}>
              <Button color="inherit" onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}>
                Fonctionnalités
              </Button>
              <Button color="inherit" onClick={() => document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth' })}>
                Tarifs
              </Button>
              <Button color="inherit" onClick={() => document.getElementById('faq')?.scrollIntoView({ behavior: 'smooth' })}>
                FAQ
              </Button>
            </Box>

            <Box sx={{ display: { xs: 'none', md: 'flex' }, gap: 1 }}>
              <Button onClick={() => router.push('/login')}>Connexion</Button>
              <Button variant="contained" onClick={() => router.push('/register')}>
                Commencer
              </Button>
            </Box>

            <IconButton
              sx={{ display: { xs: 'flex', md: 'none' } }}
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <Close /> : <Menu />}
            </IconButton>
          </Box>
        </Container>
      </Box>

      {/* Hero Section */}
      <Box
        sx={{
          background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.05)} 0%, ${alpha(theme.palette.success.main, 0.05)} 100%)`,
          py: { xs: 8, md: 12 },
        }}
      >
        <Container maxWidth="lg">
          <Grid container spacing={6} alignItems="center">
            <Grid item xs={12} md={6}>
              <Chip
                label="Propulsé par l'Intelligence Artificielle"
                icon={<AutoAwesome />}
                sx={{ mb: 3, bgcolor: alpha('#8B3A2F', 0.1), color: '#8B3A2F' }}
              />
              <Typography variant="h2" fontWeight={900} sx={{ mb: 2, fontSize: { xs: '2rem', md: '3rem' } }}>
                Gérez votre entreprise avec l'IA
              </Typography>
              <Typography variant="h6" color="text.secondary" sx={{ mb: 4, lineHeight: 1.6 }}>
                NYAMORO est la plateforme tout-en-un qui automatise et optimise la gestion de votre entreprise. 
                Marketing, finances, RH, projets... Tout est centralisé et piloté par une IA intelligente.
              </Typography>
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <Button
                  variant="contained"
                  size="large"
                  endIcon={<ArrowForward />}
                  onClick={() => router.push('/register')}
                  sx={{ px: 4 }}
                >
                  Démarrer gratuitement
                </Button>
                <Button
                  variant="outlined"
                  size="large"
                  startIcon={<Business />}
                  onClick={() => router.push('/login')}
                >
                  Voir une démo
                </Button>
              </Box>
              <Box sx={{ display: 'flex', gap: 3, mt: 4 }}>
                {features.map((feature) => (
                  <Box key={feature.title} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <CheckCircle sx={{ color: '#10B981', fontSize: 20 }} />
                    <Typography variant="body2" fontWeight={500}>
                      {feature.title}
                    </Typography>
                  </Box>
                ))}
              </Box>
            </Grid>
            <Grid item xs={12} md={6}>
              <Paper
                elevation={8}
                sx={{
                  p: 4,
                  borderRadius: 3,
                  background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.success.main} 100%)`,
                  color: 'white',
                }}
              >
                <Typography variant="h5" fontWeight={700} sx={{ mb: 3 }}>
                  12 Modules IA Intégrés
                </Typography>
                <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 2 }}>
                  {aiCapabilities.slice(0, 8).map((capability) => (
                    <Box
                      key={capability.title}
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1,
                        p: 1.5,
                        bgcolor: alpha('#fff', 0.15),
                        borderRadius: 1,
                      }}
                    >
                      {capability.icon}
                      <Typography variant="body2" fontWeight={600}>
                        {capability.title}
                      </Typography>
                    </Box>
                  ))}
                </Box>
              </Paper>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Capacités IA */}
      <Box id="features" sx={{ py: { xs: 8, md: 12 } }}>
        <Container maxWidth="lg">
          <Box sx={{ textAlign: 'center', mb: 8 }}>
            <Typography variant="h3" fontWeight={800} sx={{ mb: 2 }}>
              Ce que l'IA fait pour vous
            </Typography>
            <Typography variant="h6" color="text.secondary">
              Une intelligence artificielle dédiée à chaque aspect de votre entreprise
            </Typography>
          </Box>

          <Grid container spacing={3}>
            {aiCapabilities.map((capability) => (
              <Grid item xs={12} sm={6} md={4} key={capability.title}>
                <Card
                  sx={{
                    height: '100%',
                    transition: 'transform 0.2s, box-shadow 0.2s',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      boxShadow: 4,
                    },
                  }}
                >
                  <CardContent>
                    <Avatar
                      sx={{
                        bgcolor: alpha(capability.color, 0.1),
                        color: capability.color,
                        width: 56,
                        height: 56,
                        mb: 2,
                      }}
                    >
                      {capability.icon}
                    </Avatar>
                    <Typography variant="h6" fontWeight={600} sx={{ mb: 1 }}>
                      {capability.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {capability.description}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* Canaux de communication */}
      <Box sx={{ py: { xs: 8, md: 12 }, bgcolor: alpha('#8B3A2F', 0.02) }}>
        <Container maxWidth="lg">
          <Box sx={{ textAlign: 'center', mb: 8 }}>
            <Typography variant="h3" fontWeight={800} sx={{ mb: 2 }}>
              L'IA communique avec vous
            </Typography>
            <Typography variant="h6" color="text.secondary">
              Via vos canaux préférés, en temps réel
            </Typography>
          </Box>

          <Grid container spacing={4}>
            {communicationChannels.map((channel) => (
              <Grid item xs={12} sm={6} md={3} key={channel.title}>
                <Paper
                  sx={{
                    p: 3,
                    textAlign: 'center',
                    height: '100%',
                    transition: 'transform 0.2s',
                    '&:hover': {
                      transform: 'scale(1.05)',
                    },
                  }}
                >
                  <Avatar
                    sx={{
                      bgcolor: alpha(channel.color, 0.1),
                      color: channel.color,
                      width: 64,
                      height: 64,
                      mx: 'auto',
                      mb: 2,
                    }}
                  >
                    {channel.icon}
                  </Avatar>
                  <Typography variant="h6" fontWeight={600} sx={{ mb: 1 }}>
                    {channel.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {channel.description}
                  </Typography>
                </Paper>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* FAQ */}
      <Box id="faq" sx={{ py: { xs: 8, md: 12 } }}>
        <Container maxWidth="md">
          <Box sx={{ textAlign: 'center', mb: 6 }}>
            <Typography variant="h3" fontWeight={800} sx={{ mb: 2 }}>
              Questions fréquentes
            </Typography>
            <Typography variant="h6" color="text.secondary">
              Tout ce que vous devez savoir
            </Typography>
          </Box>

          {faqs.map((faq, index) => (
            <Accordion key={index} sx={{ mb: 1 }}>
              <AccordionSummary expandIcon={<ExpandMore />}>
                <Typography variant="subtitle1" fontWeight={600}>
                  {faq.question}
                </Typography>
              </AccordionSummary>
              <AccordionDetails>
                <Typography variant="body2" color="text.secondary">
                  {faq.answer}
                </Typography>
              </AccordionDetails>
            </Accordion>
          ))}
        </Container>
      </Box>

      {/* CTA Final */}
      <Box
        sx={{
          py: { xs: 8, md: 12 },
          background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.success.main} 100%)`,
          color: 'white',
        }}
      >
        <Container maxWidth="md">
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="h3" fontWeight={800} sx={{ mb: 2 }}>
              Prêt à transformer votre entreprise ?
            </Typography>
            <Typography variant="h6" sx={{ mb: 4, opacity: 0.9 }}>
              Rejoignez des centaines d'entreprises qui font confiance à NYAMORO
            </Typography>
            <Button
              variant="contained"
              size="large"
              endIcon={<ArrowForward />}
              onClick={() => router.push('/register')}
              sx={{
                bgcolor: 'white',
                color: 'primary.main',
                px: 4,
                '&:hover': {
                  bgcolor: alpha('#fff', 0.9),
                },
              }}
            >
              Commencer gratuitement
            </Button>
          </Box>
        </Container>
      </Box>

      {/* Footer */}
      <Box sx={{ py: 4, bgcolor: 'grey.900', color: 'white' }}>
        <Container maxWidth="lg">
          <Grid container spacing={4}>
            <Grid item xs={12} md={4}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                <Avatar sx={{ bgcolor: 'primary.main' }}>
                  <AutoAwesome />
                </Avatar>
                <Typography variant="h6" fontWeight={700}>
                  NYAMORO
                </Typography>
              </Box>
              <Typography variant="body2" sx={{ opacity: 0.7 }}>
                La plateforme de gestion autonome par IA pour les entreprises modernes.
              </Typography>
            </Grid>
            <Grid item xs={12} md={8}>
              <Grid container spacing={2}>
                <Grid item xs={6} sm={3}>
                  <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 1 }}>
                    Produit
                  </Typography>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                    <Button size="small" sx={{ color: 'white', justifyContent: 'flex-start' }}>
                      Fonctionnalités
                    </Button>
                    <Button size="small" sx={{ color: 'white', justifyContent: 'flex-start' }}>
                      Tarifs
                    </Button>
                  </Box>
                </Grid>
                <Grid item xs={6} sm={3}>
                  <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 1 }}>
                    Entreprise
                  </Typography>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                    <Button size="small" sx={{ color: 'white', justifyContent: 'flex-start' }}>
                      À propos
                    </Button>
                    <Button size="small" sx={{ color: 'white', justifyContent: 'flex-start' }}>
                      Contact
                    </Button>
                  </Box>
                </Grid>
                <Grid item xs={6} sm={3}>
                  <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 1 }}>
                    Ressources
                  </Typography>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                    <Button size="small" sx={{ color: 'white', justifyContent: 'flex-start' }}>
                      Documentation
                    </Button>
                    <Button size="small" sx={{ color: 'white', justifyContent: 'flex-start' }}>
                      Support
                    </Button>
                  </Box>
                </Grid>
                <Grid item xs={6} sm={3}>
                  <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 1 }}>
                    Légal
                  </Typography>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                    <Button size="small" sx={{ color: 'white', justifyContent: 'flex-start' }}>
                      CGU
                    </Button>
                    <Button size="small" sx={{ color: 'white', justifyContent: 'flex-start' }}>
                      Confidentialité
                    </Button>
                  </Box>
                </Grid>
              </Grid>
            </Grid>
          </Grid>
          <Box sx={{ mt: 4, pt: 4, borderTop: '1px solid', borderColor: alpha('#fff', 0.1), textAlign: 'center' }}>
            <Typography variant="body2" sx={{ opacity: 0.7 }}>
              © 2024 NYAMORO. Tous droits réservés.
            </Typography>
          </Box>
        </Container>
      </Box>
    </Box>
  );
}
