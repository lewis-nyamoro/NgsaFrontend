"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  FormControlLabel,
  Switch,
  Box,
  Stack,
  Typography,
  CircularProgress,
  Alert,
  IconButton,
} from "@mui/material";
import { Close } from "@mui/icons-material";
import { Document, UpdateDocumentRequest } from "../types";
import { documentService } from "../services/documentService";

export interface DocumentEditModalProps {
  open: boolean;
  document: Document | null;
  onClose: () => void;
  onSuccess?: (updatedDoc: Document) => void;
}

export interface EditFormData {
  category: string;
  summary: string;
  isPublicForDepartment: boolean;
  isPublicForAllDepartments: boolean;
  deadLine: string;
}

export function DocumentEditModal({
  open,
  document,
  onClose,
  onSuccess,
}: DocumentEditModalProps) {
  const [formData, setFormData] = useState<EditFormData>({
    category: "",
    summary: "",
    isPublicForDepartment: false,
    isPublicForAllDepartments: false,
    deadLine: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (document && open) {
      setFormData({
        category: document.category || "",
        summary: document.summary || "",
        isPublicForDepartment: document.isPublicForDepartment || false,
        isPublicForAllDepartments: document.isPublicForAllDepartments || false,
        deadLine: document.deadLine ? document.deadLine.split("T")[0] : "",
      });
      setError(null);
    }
  }, [document, open]);

  const handleChange =
    (field: keyof EditFormData) => (e: React.ChangeEvent<HTMLInputElement>) => {
      const value =
        e.target.type === "checkbox" ? e.target.checked : e.target.value;
      setFormData((prev) => ({ ...prev, [field]: value }));
    };

  const handleSubmit = async () => {
    if (!document) return;

    setLoading(true);
    setError(null);

    try {
      const payload: UpdateDocumentRequest = {
        category: formData.category || undefined,
        isPublicForDepartment: formData.isPublicForDepartment,
        isPublicForAllDepartments: formData.isPublicForAllDepartments,
        deadLine: formData.deadLine
          ? `${formData.deadLine}T23:59:59.000Z`
          : undefined,
        summary: formData.summary || undefined,
      };

      const response = await documentService.updateDocument(
        document.id,
        payload,
      );

      if (response.success) {
        onSuccess?.(response as unknown as Document);
        onClose();
      } else {
        setError(response.errorMessage || "Erreur lors de la mise à jour");
      }
    } catch (err: any) {
      setError(err?.message || "Erreur lors de la mise à jour du document");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Typography variant="h6" fontWeight={700}>
          Modifier le document
        </Typography>
        <IconButton onClick={onClose} size="small">
          <Close />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers>
        {document && (
          <Box sx={{ mb: 2, p: 1.5, bgcolor: "grey.50", borderRadius: 1 }}>
            <Typography variant="body2" color="text.secondary">
              Fichier: <strong>{document.fileName}</strong>
            </Typography>
          </Box>
        )}

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <Stack spacing={2.5}>
          <TextField
            label="Catégorie"
            value={formData.category}
            onChange={handleChange("category")}
            fullWidth
            size="small"
          />

          <TextField
            label="summary"
            value={formData.summary}
            onChange={handleChange("summary")}
            fullWidth
            multiline
            rows={3}
            size="small"
            placeholder="Ajouter un résumé..."
          />

          <TextField
            label="Date limite"
            type="date"
            value={formData.deadLine}
            onChange={handleChange("deadLine")}
            fullWidth
            size="small"
            InputLabelProps={{ shrink: true }}
          />

          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2 }}>
            <FormControlLabel
              control={
                <Switch
                  checked={formData.isPublicForDepartment}
                  onChange={handleChange("isPublicForDepartment")}
                  color="primary"
                />
              }
              label="Partage avec le departements"
            />

            <FormControlLabel
              control={
                <Switch
                  checked={formData.isPublicForAllDepartments}
                  onChange={handleChange("isPublicForAllDepartments")}
                  color="primary"
                />
              }
              label="Public visible par d'autres départements"
            />
          </Box>
        </Stack>
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose} disabled={loading}>
          Annuler
        </Button>
        <Button
          variant="contained"
          onClick={handleSubmit}
          disabled={loading}
          startIcon={loading && <CircularProgress size={16} color="inherit" />}
        >
          {loading ? "Enregistrement..." : "Enregistrer"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
