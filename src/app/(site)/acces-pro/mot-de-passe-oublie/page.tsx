import { ForgotPasswordForm } from "@/components/forgot-password-form";

export default function MotDePasseOubliePage() {
  return (
    <main className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-4 py-16">
      <ForgotPasswordForm espace="pro" />
    </main>
  );
}
