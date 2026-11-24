"use client";

import * as React from "react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

export interface FormFieldProps {
  label: string;
  htmlFor?: string;
  error?: string;
  hint?: string;
  required?: boolean;
  multiline?: boolean;
  rows?: number;
  className?: string;
  inputClassName?: string;
  id?: string;
  name?: string;
  type?: React.HTMLInputTypeAttribute;
  value?: string | number;
  defaultValue?: string | number;
  placeholder?: string;
  disabled?: boolean;
  readOnly?: boolean;
  autoComplete?: string;
  onChange?: React.ChangeEventHandler<HTMLInputElement | HTMLTextAreaElement>;
  onBlur?: React.FocusEventHandler<HTMLInputElement | HTMLTextAreaElement>;
}

/**
 * Composable labeled input/textarea field with inline error and hint display.
 */
export function FormField({
  label,
  htmlFor,
  error,
  hint,
  required,
  multiline = false,
  rows = 3,
  className,
  inputClassName,
  id,
  name,
  type = "text",
  value,
  defaultValue,
  placeholder,
  disabled,
  readOnly,
  autoComplete,
  onChange,
  onBlur,
}: FormFieldProps) {
  const generatedId = React.useId();
  const fieldId = htmlFor ?? id ?? generatedId;

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <Label htmlFor={fieldId} className="text-[13px] font-medium text-foreground">
        <span>{label}</span>
        {required ? <span className="text-destructive">*</span> : null}
      </Label>
      {multiline ? (
        <Textarea
          id={fieldId}
          name={name}
          rows={rows}
          value={value}
          defaultValue={defaultValue}
          placeholder={placeholder}
          disabled={disabled}
          readOnly={readOnly}
          aria-invalid={Boolean(error)}
          onChange={onChange}
          onBlur={onBlur}
          className={inputClassName}
        />
      ) : (
        <Input
          id={fieldId}
          name={name}
          type={type}
          value={value}
          defaultValue={defaultValue}
          placeholder={placeholder}
          disabled={disabled}
          readOnly={readOnly}
          autoComplete={autoComplete}
          aria-invalid={Boolean(error)}
          onChange={onChange}
          onBlur={onBlur}
          className={cn("h-9", inputClassName)}
        />
      )}
      {error ? (
        <p role="alert" className="text-xs font-medium text-destructive">
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  );
}

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectFieldProps {
  label: string;
  htmlFor?: string;
  error?: string;
  hint?: string;
  required?: boolean;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  options: SelectOption[];
  disabled?: boolean;
  className?: string;
  triggerClassName?: string;
}

/**
 * Composable labeled select field built on `@/components/ui/select`.
 */
export function SelectField({
  label,
  htmlFor,
  error,
  hint,
  required,
  value,
  defaultValue,
  onValueChange,
  placeholder = "Pilih...",
  options,
  disabled,
  className,
  triggerClassName,
}: SelectFieldProps) {
  const generatedId = React.useId();
  const fieldId = htmlFor ?? generatedId;

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <Label htmlFor={fieldId} className="text-[13px] font-medium text-foreground">
        <span>{label}</span>
        {required ? <span className="text-destructive">*</span> : null}
      </Label>
      <Select
        value={value}
        defaultValue={defaultValue}
        onValueChange={onValueChange}
        disabled={disabled}
      >
        <SelectTrigger
          id={fieldId}
          aria-invalid={Boolean(error)}
          className={cn("h-9 w-full", triggerClassName)}
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value} disabled={option.disabled}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {error ? (
        <p role="alert" className="text-xs font-medium text-destructive">
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  );
}
