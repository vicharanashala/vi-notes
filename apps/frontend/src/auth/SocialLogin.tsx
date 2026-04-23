import { signIn } from ".";
import { toast } from "react-toastify";
import { Button } from "@/ui/Button";
import { FcGoogle } from "react-icons/fc";

interface SocialLoginProps {
  callbackURL: string;
}

export default function SocialLogin({ callbackURL }: SocialLoginProps) {
  const doSocialLogin = async (formData: FormData) => {
    const action = formData.get("action");
    if (!action || typeof action !== "string") return;

    switch (action) {
      case "google":
        await signIn.social({ provider: "google", callbackURL });
        break;

      default:
        console.error("Unknown auth provider:", action);
        toast.error("Unknown authentication provider.");
        return;
    }
  };

  return (
    <form action={doSocialLogin} className="w-full flex flex-row gap-3 justify-center">
      <Button
        className="text-lg flex bg-transparent! text-muted items-center gap-1 border-2 shadow-md hover:shadow-inner dark:shadow-muted/15 rounded-full cursor-pointer transition-all px-4 py-2 mb-4"
        type="submit"
        name="action"
        value="google"
      >
        <FcGoogle /> Sign In With Google
      </Button>
    </form>
  );
}
