"use client";

import type { Provider } from "@supabase/supabase-js";
import type { ButtonProps } from "@ui/button";
import type { ReactNode } from "react";

import { Button } from "@ui/button";
import { Form } from "@ui/form";
import { Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { safeGroupDestination } from "@/lib/auth-redirect";
import { createClient } from "@/utils/supabase/client";

interface OAuthButtonProps extends ButtonProps {
  icon: ReactNode;
  label: string;
  provider: Provider;
}

export function OAuthButton({
  icon,
  label,
  provider,
  ...props
}: OAuthButtonProps) {
  const form = useForm();

  async function onValid() {
    try {
      const supabase = createClient();
      const requested = new URLSearchParams(window.location.search).get("next");
      const target = new URL("/auth/callback", window.location.origin);
      target.searchParams.set("next", safeGroupDestination(requested));
      const { error } = await supabase.auth.signInWithOAuth({
        options: {
          redirectTo: target.href,
        },
        provider,
      });

      if (error) throw error;
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : `Failed to login with ${label}`,
      );
    }
  }

  const isLoading = form.formState.isSubmitting;

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onValid)}>
        <Button disabled={isLoading} {...props}>
          {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : icon}
          {isLoading ? "Logging in..." : `Continue with ${label}`}
        </Button>
      </form>
    </Form>
  );
}
