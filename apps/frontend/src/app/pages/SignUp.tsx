import { useEffect, useState, useTransition } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import Navbar from "@/components/Navbar";
import SocialLogin from "@/auth/SocialLogin";
import { Input, PasswordInput } from "@/ui/Input";
import { signupSchema } from "@/schemas/auth/signupSchema";
import type z from "zod";
import { signUp, useSession } from "@/auth";
import { toast } from "react-toastify";
import { AuthAgreeAndSubmitButton } from "@/components/AuthAgreeAndSubmitButton";
import { resolveCallbackURL } from "@/utils/resolveCallbackURL";

type SignUpFormData = z.infer<typeof signupSchema>;
type Errors = Partial<Record<keyof SignUpFormData, string>>;

export default function SignUp() {
  const { data } = useSession();
  const navigate = useNavigate();

  const isAuthenticated = !!data?.user;

  useEffect(() => {
    if (isAuthenticated) {
      void navigate("/dashboard");
    }
  }, [isAuthenticated, navigate]);

  const [searchParams] = useSearchParams();
  const goNext = searchParams.get("next") ?? "/dashboard";
  const callbackURL = resolveCallbackURL(window.location.origin, goNext);

  const [isPending, startTransition] = useTransition();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState<Errors>({});
  const [signUpSuccessMessage, setSignUpSuccessMessage] = useState("");

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setErrors((prev) => ({ ...prev, [e.target.name]: undefined }));
  };

  const onSubmit = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrors({});

    startTransition(async () => {
      try {
        const credentials = signupSchema.safeParse({
          ...formData,
          email: formData.email.toLowerCase().replace(/\+.*(?=@)/, ""),
        });

        if (!credentials.success) {
          const err = credentials.error.issues.reduce<Errors>((acc, { path, message }) => {
            acc[path[0] as keyof SignUpFormData] = message;
            return acc;
          }, {});
          setErrors(err);
          return;
        }

        await signUp.email(
          {
            email: credentials.data.email,
            password: credentials.data.password,
            name: credentials.data.name,
            callbackURL,
          },
          {
            onSuccess: () => {
              setSignUpSuccessMessage(
                "Sign up successful! Please check your email to verify your account.",
              );
              setFormData({ name: "", email: "", password: "", confirmPassword: "" });
            },
            onError: (ctx) => {
              const errCode = ctx.error.code as string | undefined;

              if (errCode === "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL") {
                setErrors({ email: "Email already exists" });
                return;
              }

              toast.error(ctx.error.message);
            },
          },
        );
      } catch {
        toast.error("An unexpected error occurred.");
      }
    });
  };

  return (
    <>
      <Navbar />
      <div className="w-full max-w-5xl mx-auto px-6 py-16">
        <div className="mt-2 mb-10">
          <p className="font-mono text-xs text-secondary uppercase tracking-widest mb-3">
            — Join us
          </p>
          <h1 className="font-serif text-4xl font-bold">Create account</h1>
        </div>
        <div className="w-full max-w-md mx-auto">
          {signUpSuccessMessage && (
            <p className="text-sm text-success mb-4 w-full bg-success/5 border border-success p-4">
              {signUpSuccessMessage}
            </p>
          )}
          <form className="space-y-4" onSubmit={onSubmit}>
            <Input
              name="name"
              placeholder="John Doe"
              autoComplete="name"
              label="Name"
              value={formData.name}
              onChange={handleInputChange}
            />
            {errors.name && <p className="text-xs pl-2 -mt-1 text-danger">{errors.name}</p>}

            <Input
              type="email"
              name="email"
              placeholder="john@example.com"
              autoComplete="email"
              label="Email"
              value={formData.email}
              onChange={handleInputChange}
            />
            {errors.email && <p className="text-xs pl-2 -mt-1 text-danger">{errors.email}</p>}

            <PasswordInput
              name="password"
              placeholder="••••••••"
              autoComplete="new-password"
              label="Password"
              value={formData.password}
              onChange={handleInputChange}
            />
            {errors.password && <p className="text-xs pl-2 -mt-1 text-danger">{errors.password}</p>}
            <PasswordInput
              name="confirmPassword"
              placeholder="••••••••"
              autoComplete="new-password"
              label="Confirm Password"
              value={formData.confirmPassword}
              onChange={handleInputChange}
            />
            {errors.confirmPassword && (
              <p className="text-xs pl-2 -mt-1 text-danger">{errors.confirmPassword}</p>
            )}

            <AuthAgreeAndSubmitButton
              disabled={
                Object.values(errors).some((err) => err !== undefined) ||
                Object.values(formData).some((val) => val === "")
              }
              loading={isPending}
            />
          </form>
          <div className="flex items-center gap-3 my-6">
            <div className="flex-1 h-px bg-border" />
            <span className="font-mono text-xs text-muted">or</span>
            <div className="flex-1 h-px bg-border" />
          </div>

          <SocialLogin callbackURL={callbackURL} />

          <p className="text-center font-mono text-xs text-stone-500 mt-6">
            Already have an account?{" "}
            <Link to="/signin" className="text-secondary hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </>
  );
}
