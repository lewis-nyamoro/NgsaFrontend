'use client';

import { TextField, TextFieldProps } from '@mui/material';

export type FormFieldProps = TextFieldProps & {
  // Additional custom props can be added here
};

export function FormField(props: FormFieldProps) {
  return <TextField fullWidth {...props} />;
}
