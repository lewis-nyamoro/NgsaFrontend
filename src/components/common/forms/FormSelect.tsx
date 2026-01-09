'use client';

import { FormControl, InputLabel, Select, MenuItem, SelectProps } from '@mui/material';

export interface FormSelectOption {
  value: string | number;
  label: string;
}

export interface FormSelectProps extends Omit<SelectProps, 'children'> {
  options: FormSelectOption[];
  emptyOption?: string;
}

export function FormSelect({
  label,
  options,
  emptyOption,
  fullWidth = true,
  ...props
}: FormSelectProps) {
  return (
    <FormControl fullWidth={fullWidth}>
      {label && <InputLabel>{label}</InputLabel>}
      <Select label={label} {...props}>
        {emptyOption && <MenuItem value="">{emptyOption}</MenuItem>}
        {options.map((option) => (
          <MenuItem key={option.value} value={option.value}>
            {option.label}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
}
