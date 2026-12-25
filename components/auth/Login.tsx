"use client";

import { useRouter } from "next/navigation";

import Link from "next/link";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";

import { PasswordInput } from "../forms/password-input";
import { useState } from "react";
import { loginSubmitHandler } from "@/utilities/api";
import { AlertCircle, Loader2 } from "lucide-react";

import { LoginPayload } from "@/types/data";
import { loginFormSchema } from "@/utilities/validation-schemas";
import { useOtp } from "@/hooks/useOtp";
import { useFormDraft } from "@/hooks/usePageDraft";
import {
  clearLoginFlowState,
  createPendingLoginSession,
  stagePendingLogin,
  stagePendingSignIn,
  storeLoginNationalId,
} from "@/utilities/login-flow";

const formSchema = loginFormSchema;

const Login: React.FC = () => {
  const router = useRouter();

  const { sendOtp } = useOtp();
  const [isLoading, setIsLoading] = useState(false);
  const [loginError, setLoginError] = useState("");
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      national_identifier: "",
      password: "",
    },
  });
  // A reload (such as switching "Desktop site" on a phone) keeps the ID number
  // typed; the password is never kept.
  useFormDraft("login", form, ["national_identifier"]);

  function extractApiError(response: Record<string, unknown>): string {
    const raw =
      (response?.error as string) ||
      (response?.message as string) ||
      (response?.detail as string) ||
      (response?.non_field_errors as string[])?.[0];

    if (!raw) return "Something went wrong. Please try again.";

    const lower = raw.toLowerCase();
    if (
      lower.includes("invalid") ||
      lower.includes("credentials") ||
      lower.includes("incorrect") ||
      lower.includes("wrong password")
    )
      return "Incorrect ID or password. Please try again.";
    if (lower.includes("not found") || lower.includes("no account"))
      return "No account found with that ID. Please check and try again.";
    if (lower.includes("inactive") || lower.includes("disabled"))
      return "Your account has been deactivated. Please contact support.";
    if (lower.includes("locked") || lower.includes("too many"))
      return "Too many failed attempts. Please wait a moment before trying again.";

    return raw;
  }

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setLoginError("");
    clearLoginFlowState();

    try {
      const payload: LoginPayload = {
        national_identifier: values.national_identifier,
        password: values.password,
        user_type: "CUSTOMER",
      };
      const response = await loginSubmitHandler({ ...payload });
      if (response?.otp_required && response?.login_id) {
        // The password was right; the backend has texted a code to finish
        // signing in with, and gives the session only for it.
        stagePendingSignIn({
          nationalId: values.national_identifier,
          loginId: response.login_id,
          phoneEnding: response.phone_ending ?? "",
        });
        router.push("/otp-verify?from=login");
      } else if (response?.id) {
        const isActive = response?.is_active === true;

        if (!isActive) {
          setLoginError(
            "Your account has been deactivated. Please contact support.",
          );
          form.reset();
          return;
        }

        const pendingLogin = createPendingLoginSession(
          response,
          values.national_identifier,
        );

        if (!pendingLogin) {
          setLoginError(
            "We couldn't start your login session. Please try again.",
          );
          return;
        }

        stagePendingLogin(pendingLogin);
        await sendOtp(values.national_identifier);
        router.push("/otp-verify?from=login");
      } else {
        const errorMsg = (response?.error as string) ?? "";
        if (errorMsg.toLowerCase().includes("not verified")) {
          storeLoginNationalId(values.national_identifier);
          await sendOtp(values.national_identifier);
          router.push("/otp-verify?from=login");
          return;
        }
        setLoginError(extractApiError(response));
      }
      form.reset();
    } catch {
      setLoginError(
        "Network error. Please check your connection and try again.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="bg-[#f0f6f9] flex-1 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg">
        <Card className="border border-[#d7e8ee] overflow-hidden">
          <CardHeader className="pb-2">
            <CardTitle className="text-xl text-[#1e3a5f]">
              <h1>Welcome Back</h1>
            </CardTitle>
            <CardDescription>
              Login to continue managing your motor insurance.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-4"
              >
                {loginError && (
                  <div className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{loginError}</span>
                  </div>
                )}
                <FormField
                  control={form.control}
                  name="national_identifier"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        National Identifier{" "}
                        <span className="text-red-500">*</span>
                      </FormLabel>
                      <FormControl>
                        <Input
                          id="national_identifier"
                          placeholder="ID / Passport number"
                          type="text"
                          required
                          autoComplete="national_identifier"
                          {...field}
                          onChange={(e) => {
                            field.onChange(e);
                            setLoginError("");
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <div className="flex justify-between items-center">
                        <FormLabel>
                          Password <span className="text-red-500">*</span>
                        </FormLabel>
                        <Link
                          href="/forgot-password"
                          className="text-xs text-primary hover:underline"
                        >
                          Forgot password?
                        </Link>
                      </div>
                      <FormControl>
                        <PasswordInput
                          id="password"
                          required
                          placeholder="••••••••"
                          autoComplete="current-password"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button
                  type="submit"
                  disabled={isLoading}
                  className="w-full text-white mt-2"
                >
                  {isLoading && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  Login
                </Button>
              </form>
            </Form>
            <p className="text-sm text-center text-muted-foreground mt-4">
              Don&apos;t have an account?{" "}
              <Link
                href="/signup"
                className="text-primary font-medium hover:underline"
              >
                Sign up
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Login;
