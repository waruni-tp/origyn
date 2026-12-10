
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { authApi } from "../api/auth";
import { useAuth } from "../context/AuthContext";
import AuthLayout from "../components/layout/AuthLayout";
import Input from "../components/ui/Input";
import Button from "../components/ui/Button";

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError(null);
    setIsSubmitting(true);

    try {
      const { access_token } = await authApi.login({
        email: email.trim(),
        password,
      });

      await login(access_token);
      navigate("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout
      eyebrow="WELCOME BACK"
      title="Sign in to your account"
      description="Enter your credentials below to access your Origyn account."
      sideContent={
        <>
          <h2 className="text-3xl font-semibold tracking-tight">
            Welcome to Origyn!
          </h2>

          <p className="mt-4 max-w-[260px] text-sm leading-6 text-white/80">
            New to Origyn? Create an account to get started.
          </p>

          <Link
            to="/register"
            className="mt-8 flex h-11 w-40 items-center justify-center rounded-full border border-white/80 text-xs font-semibold tracking-[0.12em] text-white transition-all duration-200 hover:bg-white hover:text-[#8271B8]"
          >
            SIGN UP
          </Link>
        </>
      }
      mobileFooter={
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Don't have an account?{" "}
          <Link
            to="/register"
            className="font-semibold text-[#8271B8] hover:underline dark:text-[#B7A8EB]"
          >
            Sign up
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
          autoComplete="current-password"
          placeholder="Enter your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <div className="pt-1">
          <Button type="submit" loading={isSubmitting}>
            Sign in
          </Button>
        </div>
      </form>
    </AuthLayout>
  );
}
