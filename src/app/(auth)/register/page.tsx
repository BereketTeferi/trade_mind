import { RegisterForm } from "@/components/auth/register-form";

export default function RegisterPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-xl font-semibold text-fg">Create your account</h1>
        <p className="text-sm text-fg-muted">
          Start journaling your trades in minutes.
        </p>
      </div>
      <RegisterForm />
    </div>
  );
}
