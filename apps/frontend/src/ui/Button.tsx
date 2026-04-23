import { cn } from "@/utils/cn";
import { Link, type LinkProps } from "react-router-dom";

const buttonClassName =
  "text-sm font-mono px-4 py-1.5 rounded-lg bg-primary text-primary-foreground hover:opacity-90 transition-opacity cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:opacity-50";

export function Button({ className, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button {...props} className={cn(buttonClassName, className)} />;
}

export function LinkButton({ className, ...props }: LinkProps) {
  return <Link {...props} className={cn(buttonClassName, className)} />;
}
