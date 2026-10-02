"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

/**
 * Reference form (task [02.10]): React Hook Form + Zod, using the shadcn v4
 * `Field` primitives.
 *
 * Copy this pattern for every form in the app:
 *   - the Zod schema is the single source of truth for validation,
 *   - the TypeScript type is inferred from the schema (never hand-written),
 *   - errors flow through `fieldState.invalid` → `data-invalid` + <FieldError />,
 *     which keeps styling and screen-reader announcements consistent.
 */

const loginSchema = z.object({
  email: z.email({ message: "Email tidak valid." }),
  password: z.string().min(8, { message: "Minimal 8 karakter." }),
});

type LoginValues = z.infer<typeof loginSchema>;

export function LoginFormExample({ onSubmit }: { onSubmit?: (values: LoginValues) => void }) {
  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  return (
    <form onSubmit={form.handleSubmit((values) => onSubmit?.(values))} noValidate>
      <FieldGroup>
        <Controller
          name="email"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="login-email">Email</FieldLabel>
              <Input
                {...field}
                id="login-email"
                type="email"
                autoComplete="email"
                placeholder="nama@jameja.id"
                aria-invalid={fieldState.invalid}
              />
              {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
            </Field>
          )}
        />

        <Controller
          name="password"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="login-password">Password</FieldLabel>
              <Input
                {...field}
                id="login-password"
                type="password"
                autoComplete="current-password"
                aria-invalid={fieldState.invalid}
              />
              <FieldDescription>Minimal 8 karakter.</FieldDescription>
              {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
            </Field>
          )}
        />

        <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
          Masuk
        </Button>
      </FieldGroup>
    </form>
  );
}
