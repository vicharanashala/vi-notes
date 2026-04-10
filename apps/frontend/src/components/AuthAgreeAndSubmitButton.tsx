import { Button } from "@/ui/Button";
import { Link } from "react-router-dom";

export function AuthAgreeAndSubmitButton({
  disabled,
  loading,
}: {
  disabled: boolean;
  loading: boolean;
}) {
  return (
    <div className="flex gap-5 mt-5 justify-between items-center">
      <p className="text-xs text-muted mt-2">
        By continuing, you agree to Our&apos;s{" "}
        <Link to="/terms-of-use" target="_blank" className="text-secondary font-semibold hover:underline">
          Terms of Use
        </Link>{" "}
        and{" "}
        <Link to="/privacy-policy" target="_blank" className="text-secondary font-semibold hover:underline">
          Privacy Policy
        </Link>
        .
      </p>

      <Button type="submit" className="min-w-26" disabled={disabled || loading}>
        {loading ? "Submitting..." : "Submit"}
      </Button>
    </div>
  );
}
