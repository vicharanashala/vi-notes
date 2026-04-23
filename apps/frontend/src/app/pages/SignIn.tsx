import { useEffect, useState, useTransition } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { signInSchema } from "@/schemas/auth/signInSchema";
import type z from "zod";
import { signIn, useSession } from "@/auth";
import { toast } from "react-toastify";
import { Input, PasswordInput } from "@/ui/Input";
import { AuthAgreeAndSubmitButton } from "@/components/AuthAgreeAndSubmitButton";
import SocialLogin from "@/auth/SocialLogin";
import Navbar from "@/components/Navbar";
import { resolveCallbackURL } from "@/utils/resolveCallbackURL";

type SignInFormData = z.infer<typeof signInSchema>;

type Errors = Partial<Record<keyof SignInFormData, string>> & {
  general?: string;
};

export default function SignIn() {
  const { data } = useSession();
  const navigate = useNavigate();

  const isAuthenticated = !!data?.user;

  useEffect(() => {
    if (isAuthenticated) {
      void navigate("/dashboard");
    }
  }, [isAuthenticated, navigate]);

  const [searchParams] = useSearchParams();
  const next = searchParams.get("next") ?? "/dashboard";
  const callbackURL = resolveCallbackURL(window.location.origin, next);

  const [isPending, startTransition] = useTransition();

  const [formData, setFormData] = useState<SignInFormData>({
    email: "",
    password: "",
  });
  const [errors, setErrors] = useState<Errors>({});

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setErrors({});
  };

  function handleSignIn(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrors({});
    startTransition(async () => {
      try {
        const credentials = signInSchema.safeParse({
          email: formData.email.toLowerCase().replace(/\+.*(?=@)/, ""),
          password: formData.password,
        });

        if (!credentials.success) {
          const err = credentials.error.issues.reduce<Errors>((acc, { path, message }) => {
            acc[path[0] as keyof SignInFormData] = message;
            return acc;
          }, {});
          setErrors(err);
          return;
        }

        await signIn.email(
          { ...credentials.data, callbackURL },
          {
            onSuccess: () => {
              toast.success("Sign in successful");
            },

            onError: (ctx) => {
              switch (ctx.error.code) {
                case "INVALID_EMAIL_OR_PASSWORD":
                  setErrors({ general: "Invalid email or password" });
                  break;

                case "EMAIL_NOT_VERIFIED":
                  setErrors({
                    general:
                      "Your email is not verified, please check your inbox for a verification email.",
                  });
                  break;

                default:
                  toast.error(ctx.error.message || "Something went wrong");
              }
            },
          },
        );
      } catch {
        toast.error("Unexpected error occurred");
      }
    });
  }

  return (
    <>
      <Navbar />

      <div className="w-full max-w-5xl mx-auto px-6 py-16">
        <div className="mt-2 mb-10">
          <p className="font-mono text-xs text-secondary uppercase tracking-widest mb-3">
            — Welcome back
          </p>
          <h1 className="font-serif text-4xl font-bold">Sign in</h1>
        </div>
        <div className="w-full max-w-md mx-auto">
          {errors?.general && (
            <p className="text-sm text-danger mb-4 w-full bg-danger/10 border border-danger p-4">
              {errors.general}
            </p>
          )}

          <SocialLogin callbackURL={callbackURL} />

          <div className="flex items-center gap-3 my-6">
            <div className="flex-1 h-px bg-border dark:bg-stone-800" />
            <span className="font-mono text-xs text-muted">or</span>
            <div className="flex-1 h-px bg-border dark:bg-stone-800" />
          </div>

          <form onSubmit={handleSignIn} className="space-y-4" onChange={() => setErrors({})}>
            <Input
              type="email"
              name="email"
              placeholder="Email"
              autoComplete="email"
              value={formData.email}
              onChange={handleInputChange}
            />
            {errors?.email && <p className="text-xs pl-2  text-danger">{errors.email}</p>}
            <PasswordInput
              name="password"
              placeholder="Password"
              autoComplete="current-password"
              value={formData.password}
              onChange={handleInputChange}
            />

            {errors?.password && <p className="text-xs pl-2  text-danger">{errors.password}</p>}

            <AuthAgreeAndSubmitButton
              disabled={Object.keys(errors).length > 0}
              loading={isPending}
            />
          </form>

          <p className="text-center font-mono text-xs text-muted mt-6">
            No account?{" "}
            <Link to="/signup" className="text-secondary hover:underline font-semibold">
              Sign up free
            </Link>
          </p>
        </div>
      </div>
    </>
  );
}
