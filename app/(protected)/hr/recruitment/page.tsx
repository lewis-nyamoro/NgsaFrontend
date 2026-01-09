'use client';

import { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  Avatar,
  Chip,
  IconButton,
  Button,
  Stack,
  TextField,
  InputAdornment,
  LinearProgress,
  Stepper,
  Step,
  StepLabel,
} from '@mui/material';
import {
  Search,
  FilterList,
  Add,
  MoreVert,
  PersonSearch,
  Description,
  VideoCall,
  CheckCircle,
  Schedule,
  Work,
  School,
  LocationOn,
  AttachFile,
  ThumbUp,
  ThumbDown,
  ArrowForward,
} from '@mui/icons-material';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

// Types
interface Candidat {
  id: number;
  nom: string;
  poste: string;
  experience: string;
  formation: string;
  localisation: string;
  etape: number;
  score: number;
  datePostulation: string;
  cvUrl?: string;
}

// Données de démonstration
const candidatsData: Candidat[] = [
  { id: 1, nom: 'Amadou Koné', poste: 'Développeur Full Stack', experience: '5 ans', formation: 'Master Informatique', localisation: 'Abidjan', etape: 3, score: 92, datePostulation: '08 Déc 2024' },
  { id: 2, nom: 'Fatou Diarra', poste: 'Chef de Projet', experience: '7 ans', formation: 'MBA', localisation: 'Abidjan', etape: 2, score: 88, datePostulation: '07 Déc 2024' },
  { id: 3, nom: 'Yao Kouadio', poste: 'Comptable Senior', experience: '4 ans', formation: 'DESCF', localisation: 'Bouaké', etape: 1, score: 75, datePostulation: '06 Déc 2024' },
  { id: 4, nom: 'Aïcha Touré', poste: 'Responsable Marketing', experience: '6 ans', formation: 'Master Marketing', localisation: 'Abidjan', etape: 4, score: 95, datePostulation: '05 Déc 2024' },
];

const postesOuverts = [
  { titre: 'Développeur Full Stack', candidats: 12, urgent: true },
  { titre: 'Chef de Projet', candidats: 8, urgent: false },
  { titre: 'Comptable Senior', candidats: 5, urgent: false },
  { titre: 'Responsable Marketing', candidats: 15, urgent: true },
];

const pipelineData = [
  { etape: 'CV reçus', count: 45 },
  { etape: 'Présélection', count: 28 },
  { etape: 'Entretien', count: 12 },
  { etape: 'Test', count: 6 },
  { etape: 'Offre', count: 3 },
];

const etapes = ['CV reçu', 'Présélection', 'Entretien', 'Test technique', 'Offre'];

export default function RecruitmentPage() {
  const [searchQuery, setSearchQuery] = useState('');

  const getScoreColor = (score: number) => {
    if (score >= 90) return '#099F69';
    if (score >= 75) return '#F68D2A';
    return '#D02241';
  };

  return (
    <Box sx={{ p: { xs: 2, md: 3 }, maxWidth: 1600, mx: 'auto' }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h5" fontWeight={600} sx={{ mb: 0.5 }}>
            Recrutement
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Gestion des candidatures et processus de recrutement
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button variant="outlined" startIcon={<Description />} size="small">
            Nouveau poste
          </Button>
          <Button variant="contained" startIcon={<PersonSearch />} size="small">
            Importer CV
          </Button>
        </Box>
      </Box>

      {/* Stats */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' },
          gap: 2,
          mb: 3,
        }}
      >
        {[
          { label: 'Postes ouverts', value: 4, icon: <Work />, color: '#3385F0', bgColor: '#EAF3FD' },
          { label: 'Candidatures', value: 45, icon: <Description />, color: '#099F69', bgColor: '#E6F5F0' },
          { label: 'Entretiens prévus', value: 8, icon: <VideoCall />, color: '#F68D2A', bgColor: '#FEEFE1' },
          { label: 'Offres envoyées', value: 3, icon: <CheckCircle />, color: '#A641FA', bgColor: '#F2E4FE' },
        ].map((stat) => (
          <Paper key={stat.label} sx={{ p: 2.5 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Avatar sx={{ bgcolor: stat.bgColor, color: stat.color }}>
                {stat.icon}
              </Avatar>
              <Box>
                <Typography variant="h5" fontWeight={600}>
                  {stat.value}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {stat.label}
                </Typography>
              </Box>
            </Box>
          </Paper>
        ))}
      </Box>

      {/* Main Content */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: '1fr 320px' },
          gap: 3,
        }}
      >
        {/* Candidats */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          {/* Pipeline */}
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
              Pipeline de recrutement
            </Typography>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={pipelineData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#EBF2F5" />
                <XAxis type="number" fontSize={11} stroke="#77878F" />
                <YAxis dataKey="etape" type="category" fontSize={11} stroke="#77878F" width={80} />
                <Tooltip />
                <Bar dataKey="count" fill="#3385F0" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Paper>

          {/* Liste des candidats */}
          <Paper sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <Typography variant="h6" fontWeight={600}>
                Candidats en cours
              </Typography>
              <TextField
                size="small"
                placeholder="Rechercher..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search fontSize="small" />
                    </InputAdornment>
                  ),
                }}
                sx={{ width: 200 }}
              />
            </Box>

            <Stack spacing={2}>
              {candidatsData.map((candidat) => (
                <Paper
                  key={candidat.id}
                  variant="outlined"
                  sx={{
                    p: 2,
                    transition: 'all 0.2s',
                    '&:hover': {
                      borderColor: 'primary.main',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                    },
                  }}
                >
                  <Box sx={{ display: 'flex', gap: 2 }}>
                    <Avatar sx={{ width: 48, height: 48, bgcolor: 'primary.main' }}>
                      {candidat.nom.split(' ').map(n => n[0]).join('')}
                    </Avatar>
                    <Box sx={{ flex: 1 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                        <Box>
                          <Typography variant="subtitle2" fontWeight={600}>
                            {candidat.nom}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {candidat.poste}
                          </Typography>
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Box
                            sx={{
                              px: 1.5,
                              py: 0.5,
                              borderRadius: 1,
                              bgcolor: `${getScoreColor(candidat.score)}15`,
                              color: getScoreColor(candidat.score),
                              fontWeight: 600,
                              fontSize: '0.8rem',
                            }}
                          >
                            {candidat.score}%
                          </Box>
                        </Box>
                      </Box>

                      <Box sx={{ display: 'flex', gap: 2, mb: 2, flexWrap: 'wrap' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          <Work sx={{ fontSize: 14, color: 'text.secondary' }} />
                          <Typography variant="caption" color="text.secondary">{candidat.experience}</Typography>
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          <School sx={{ fontSize: 14, color: 'text.secondary' }} />
                          <Typography variant="caption" color="text.secondary">{candidat.formation}</Typography>
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          <LocationOn sx={{ fontSize: 14, color: 'text.secondary' }} />
                          <Typography variant="caption" color="text.secondary">{candidat.localisation}</Typography>
                        </Box>
                      </Box>

                      <Box sx={{ mb: 2 }}>
                        <Stepper activeStep={candidat.etape - 1} alternativeLabel sx={{ '& .MuiStepLabel-label': { fontSize: '0.65rem' } }}>
                          {etapes.map((label) => (
                            <Step key={label}>
                              <StepLabel>{label}</StepLabel>
                            </Step>
                          ))}
                        </Stepper>
                      </Box>

                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography variant="caption" color="text.secondary">
                          Postulé le {candidat.datePostulation}
                        </Typography>
                        <Box sx={{ display: 'flex', gap: 1 }}>
                          <IconButton size="small" sx={{ bgcolor: 'error.light', color: 'error.main', '&:hover': { bgcolor: 'error.main', color: 'white' } }}>
                            <ThumbDown sx={{ fontSize: 16 }} />
                          </IconButton>
                          <IconButton size="small" sx={{ bgcolor: 'success.light', color: 'success.main', '&:hover': { bgcolor: 'success.main', color: 'white' } }}>
                            <ThumbUp sx={{ fontSize: 16 }} />
                          </IconButton>
                          <IconButton size="small">
                            <AttachFile sx={{ fontSize: 16 }} />
                          </IconButton>
                          <IconButton size="small">
                            <MoreVert sx={{ fontSize: 16 }} />
                          </IconButton>
                        </Box>
                      </Box>
                    </Box>
                  </Box>
                </Paper>
              ))}
            </Stack>
          </Paper>
        </Box>

        {/* Sidebar */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          {/* Postes ouverts */}
          <Paper sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6" fontWeight={600}>
                Postes ouverts
              </Typography>
              <Button size="small" endIcon={<ArrowForward />}>
                Voir tout
              </Button>
            </Box>
            <Stack spacing={1.5}>
              {postesOuverts.map((poste, index) => (
                <Box
                  key={index}
                  sx={{
                    p: 2,
                    borderRadius: 1,
                    bgcolor: 'grey.50',
                    cursor: 'pointer',
                    '&:hover': { bgcolor: 'grey.100' },
                  }}
                >
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <Box>
                      <Typography variant="body2" fontWeight={500}>
                        {poste.titre}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {poste.candidats} candidats
                      </Typography>
                    </Box>
                    {poste.urgent && (
                      <Chip label="Urgent" size="small" color="error" sx={{ height: 20, fontSize: '0.6rem' }} />
                    )}
                  </Box>
                </Box>
              ))}
            </Stack>
          </Paper>

          {/* Entretiens à venir */}
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
              Entretiens à venir
            </Typography>
            <Stack spacing={2}>
              {[
                { nom: 'Amadou Koné', date: '12 Déc', heure: '10:00', type: 'Technique' },
                { nom: 'Fatou Diarra', date: '13 Déc', heure: '14:30', type: 'RH' },
              ].map((entretien, index) => (
                <Box key={index} sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Avatar sx={{ width: 36, height: 36, bgcolor: 'primary.main', fontSize: '0.8rem' }}>
                    {entretien.nom.split(' ').map(n => n[0]).join('')}
                  </Avatar>
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="body2" fontWeight={500}>
                      {entretien.nom}
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Schedule sx={{ fontSize: 12, color: 'text.secondary' }} />
                      <Typography variant="caption" color="text.secondary">
                        {entretien.date} à {entretien.heure}
                      </Typography>
                    </Box>
                  </Box>
                  <Chip label={entretien.type} size="small" sx={{ height: 20, fontSize: '0.65rem' }} />
                </Box>
              ))}
            </Stack>
          </Paper>
        </Box>
      </Box>
    </Box>
  );
}
