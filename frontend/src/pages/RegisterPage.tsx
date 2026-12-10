
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { authApi } from "../api/auth";
import AuthLayout from "../components/layout/AuthLayout";
import Input from "../components/ui/Input";
import Button from "../components/ui/Button";

export default function RegisterPage() {
  const navigate = useNavigate();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError(null);
    setIsSubmitting(true);

    try {
      await authApi.register({
        full_name: fullName.trim() || undefined,
        email: email.trim(),
        password,
      });

      navigate("/login");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Registration failed"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout
      eyebrow="GET STARTED"
      title="Create your account"
      description="Enter your details below to create your Origyn account."
      sideContent={
        <>
          <h2 className="text-3xl font-semibold tracking-tight">
            Welcome Back!
          </h2>

          <p className="mt-4 max-w-[260px] text-sm leading-6 text-white/80">
            Already have an account? Sign in to continue where you left off.
          </p>

          <Link
            to="/login"
            className="mt-8 flex h-11 w-40 items-center justify-center rounded-full border border-white/80 text-xs font-semibold tracking-[0.12em] text-white transition-all duration-200 hover:bg-white hover:text-[#8271B8]"
          >
            SIGN IN
          </Link>
        </>
      }
      mobileFooter={
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-semibold text-[#8271B8] hover:underline dark:text-[#B7A8EB]"
          >
            Log in
          </Link>
        </p>
      }
    >
      {error && (
        <div
          role="alert"
          className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <Input
          label="Full name"
          name="fullName"
          type="text"
          autoComplete="name"
          placeholder="Enter your full name"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
        />

        <Input
          label="Email address"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <Input
          label="Password"
          name="password"
          type="password"
          required
          autoComplete="new-password"
          placeholder="Create a strong password"
          hint="At least 8 characters, including uppercase, lowercase, a number, and a symbol."
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <div className="pt-1">
          <Button type="submit" loading={isSubmitting}>
            Create account
          </Button>
        </div>
      </form>
    </AuthLayout>
  );
}
