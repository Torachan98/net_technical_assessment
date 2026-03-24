import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Navigate, useNavigate } from "react-router-dom";
import { z } from "zod";
import { ApiError } from "@/api/client";
import { Button } from "@/components/atoms/Button";
import { Input } from "@/components/atoms/Input";
import { Card, CardBody } from "@/components/molecules/Card";
import { FormField } from "@/components/molecules/FormField";
import { AuthLayoutTemplate } from "@/components/templates/AuthLayoutTemplate";
import { useAuth } from "@/hooks/useAuth";

const schema = z.object({
  username: z.string().min(1, "Required"),
  password: z.string().min(1, "Required"),
});

type FormValues = z.infer<typeof schema>;

function LoginForm() {
  const { login } = useAuth();
  const nav = useNavigate();
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      await login(values.username, values.password);
      nav("/app/dashboards", { replace: true });
    } catch (e) {
      if (e instanceof ApiError) setFormError("Invalid username or password.");
      else setFormError("Could not sign in.");
    }
  });

  return (
    <AuthLayoutTemplate>
      <Card>
        <CardBody className="space-y-6 p-4 sm:p-6">
          <div>
            <h1 className="text-xl font-semibold text-white">Sign in</h1>
            <p className="mt-1 text-sm text-slate-500">
              Demo account: <span className="text-slate-300">demo</span> /{" "}
              <span className="text-slate-300">Demo123!</span>
            </p>
          </div>
          <form className="space-y-4" onSubmit={onSubmit} noValidate>
            <FormField label="Username" error={errors.username?.message}>
              <Input id="login-username" autoComplete="username" {...register("username")} />
            </FormField>
            <FormField label="Password" error={errors.password?.message}>
              <Input
                id="login-password"
                type="password"
                autoComplete="current-password"
                {...register("password")}
              />
            </FormField>
            {formError ? <p className="text-sm text-red-400">{formError}</p> : null}
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? "Signing in…" : "Sign in"}
            </Button>
          </form>
        </CardBody>
      </Card>
    </AuthLayoutTemplate>
  );
}

export function LoginPage() {
  const { token } = useAuth();
  if (token) return <Navigate to="/app/dashboards" replace />;
  return <LoginForm />;
}
