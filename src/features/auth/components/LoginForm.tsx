import { isAxiosError } from "axios";
import { LoaderCircle } from "lucide-react";
import { useState, type ChangeEvent, type FormEvent } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { loginSchema, type LoginFormValues } from "@/features/auth/schemas/authSchemas";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { Button } from "@/shared/components/ui/button";

type LoginFormErrors = Partial<Record<keyof LoginFormValues, string>>;

type LoginRouteState = {
  from?: {
    pathname?: string;
    search?: string;
  };
};

const initialValues: LoginFormValues = {
  email: "admin@example.com",
  password: "Admin12345",
};

function getRedirectPath(state: unknown) {
  const routeState = state as LoginRouteState | null;
  const pathname = routeState?.from?.pathname ?? "/dashboard";
  const search = routeState?.from?.search ?? "";

  return `${pathname}${search}`;
}

function getValidationErrors(values: LoginFormValues) {
  const parsedValues = loginSchema.safeParse(values);

  if (parsedValues.success) {
    return { data: parsedValues.data, errors: {} };
  }

  const errors: LoginFormErrors = {};

  for (const issue of parsedValues.error.issues) {
    const field = issue.path[0];

    if ((field === "email" || field === "password") && !errors[field]) {
      errors[field] = issue.message;
    }
  }

  return { data: null, errors };
}

function getLoginErrorMessage(error: unknown) {
  if (isAxiosError(error)) {
    const status = error.response?.status;

    if (status === 401 || status === 403) {
      return "Invalid email or password.";
    }

    if (status === 429) {
      return "Too many login attempts. Try again later.";
    }

    const responseData = error.response?.data;

    if (
      responseData &&
      typeof responseData === "object" &&
      "message" in responseData &&
      typeof responseData.message === "string"
    ) {
      return responseData.message;
    }
  }

  return "Unable to sign in. Check the API connection and try again.";
}

export function LoginForm() {
  const { login } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [values, setValues] = useState<LoginFormValues>(initialValues);
  const [errors, setErrors] = useState<LoginFormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const field = event.target.name as keyof LoginFormValues;
    const { value } = event.target;

    setValues((currentValues) => ({
      ...currentValues,
      [field]: value,
    }));

    setErrors((currentErrors) => ({
      ...currentErrors,
      [field]: undefined,
    }));
    setFormError(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const validation = getValidationErrors(values);

    if (!validation.data) {
      setErrors(validation.errors);
      return;
    }

    setIsSubmitting(true);

    try {
      await login(validation.data);
      navigate(getRedirectPath(location.state), { replace: true });
    } catch (error) {
      setFormError(getLoginErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit} noValidate>
      <label className="block space-y-2">
        <span className="text-sm font-medium text-[#34434c]">Email</span>
        <input
          aria-describedby={errors.email ? "login-email-error" : undefined}
          aria-invalid={Boolean(errors.email)}
          autoComplete="email"
          className="h-10 w-full rounded-md border border-[#cbd5d9] px-3 text-sm outline-none transition focus:border-[#1f7a6d] focus:ring-2 focus:ring-[#1f7a6d]/15 aria-invalid:border-[#b3261e] aria-invalid:focus:border-[#b3261e] aria-invalid:focus:ring-[#b3261e]/15"
          name="email"
          onChange={handleChange}
          type="email"
          value={values.email}
        />
        {errors.email ? (
          <p className="text-xs font-medium text-[#b3261e]" id="login-email-error">
            {errors.email}
          </p>
        ) : null}
      </label>

      <label className="block space-y-2">
        <span className="text-sm font-medium text-[#34434c]">Password</span>
        <input
          aria-describedby={errors.password ? "login-password-error" : undefined}
          aria-invalid={Boolean(errors.password)}
          autoComplete="current-password"
          className="h-10 w-full rounded-md border border-[#cbd5d9] px-3 text-sm outline-none transition focus:border-[#1f7a6d] focus:ring-2 focus:ring-[#1f7a6d]/15 aria-invalid:border-[#b3261e] aria-invalid:focus:border-[#b3261e] aria-invalid:focus:ring-[#b3261e]/15"
          name="password"
          onChange={handleChange}
          type="password"
          value={values.password}
        />
        {errors.password ? (
          <p className="text-xs font-medium text-[#b3261e]" id="login-password-error">
            {errors.password}
          </p>
        ) : null}
      </label>

      {formError ? (
        <p className="rounded-md border border-[#f3b8b4] bg-[#fff4f3] px-3 py-2 text-sm font-medium text-[#8f1f18]">
          {formError}
        </p>
      ) : null}

      <Button className="w-full" disabled={isSubmitting} type="submit">
        {isSubmitting ? (
          <LoaderCircle className="animate-spin" size={17} aria-hidden="true" />
        ) : null}
        {isSubmitting ? "Signing in" : "Sign in"}
      </Button>
    </form>
  );
}
