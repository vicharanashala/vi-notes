"use client";
import { cn } from "@/utils/cn";
import { useState } from "react";
import { FaRegEye, FaRegEyeSlash } from "react-icons/fa";

export type InputProps = React.InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
  labelClassName?: string;
  inputClassName?: string;
};

export function Input({
  type = "text",
  name = "text",
  className = "",
  maxLength = 512,
  label = "",
  labelClassName = "",
  inputClassName = "",
  ...props
}: InputProps) {
  return (
    <div className={cn("w-full flex flex-col relative", label && "mt-3", className)}>
      {label && (
        <label
          className={cn(
            "block font-mono text-xs text-muted uppercase tracking-wider mb-1.5",
            labelClassName,
          )}
        >
          {label}
        </label>
      )}
      <input
        type={type}
        name={name}
        className={cn(
          "w-full px-4 py-3 rounded-xl border bg-transparent text-sm font-mono placeholder-subtle",
          "focus:outline-none focus:ring-2 focus:ring-ring transition",
          "disabled:cursor-not-allowed disabled:bg-subtle disabled:placeholder:text-gray-500",
          inputClassName,
        )}
        maxLength={maxLength}
        {...props}
      />
    </div>
  );
}

export function PasswordInput({
  name = "password",
  placeholder = "Enter Password...",
  className = "",
  inputClassName = "",
  ...props
}: InputProps) {
  const [showPass, setShowPass] = useState(false);
  return (
    <div className={cn("relative w-full", className)}>
      <Input
        type={showPass ? "text" : "password"}
        name={name}
        placeholder={placeholder}
        className={className}
        inputClassName={cn("pr-11", inputClassName)}
        {...props}
      />
      <button
        type="button"
        aria-label={showPass ? "Hide password" : "Show password"}
        className="absolute bottom-2.25 right-3 cursor-pointer hover:scale-110 transition-all duration-300"
        onClick={() => setShowPass(!showPass)}
      >
        {showPass ? <FaRegEyeSlash className="size-6" /> : <FaRegEye className="size-6" />}
      </button>
    </div>
  );
}
