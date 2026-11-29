import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-medium transition-[background-color,border-color,color,box-shadow,opacity,transform] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg)] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 cursor-pointer select-none",
  {
    variants: {
      variant: {
        default:
          "bg-[var(--surface-inverted)] text-[var(--text-inverted)] shadow hover:opacity-90 active:scale-[0.98]",
        primary:
          "bg-[var(--primary)] text-[var(--on-primary)] font-semibold shadow-[0_1px_0_rgba(255,255,255,0.35)_inset,0_8px_20px_-10px_var(--glow)] hover:brightness-[1.06] hover:text-[var(--on-primary)] active:scale-[0.98]",
        lime:
          "bg-lime text-[var(--on-primary)] font-semibold shadow hover:bg-[var(--primary)]/90 hover:text-[var(--on-primary)] active:scale-[0.98]",
        accent:
          "bg-lime text-[var(--on-primary)] font-semibold shadow hover:bg-[var(--primary)]/90 hover:text-[var(--on-primary)] active:scale-[0.98]",
        green:
          "bg-[var(--primary)] text-[var(--on-primary)] shadow hover:brightness-105 active:scale-[0.98]",
        destructive:
          "bg-error text-white shadow-sm hover:bg-error/90 active:scale-[0.98]",
        outline:
          "border border-[var(--border-strong)] bg-transparent text-[var(--text-primary)] hover:bg-[var(--surface-2)] hover:text-[var(--text-primary)] active:scale-[0.98]",
        secondary:
          "bg-[var(--surface-2)] text-[var(--text-primary)] border border-[var(--border)] hover:bg-[var(--border)] hover:text-[var(--text-primary)] active:scale-[0.98]",
        ghost:
          "text-[var(--text-primary)] hover:bg-[var(--surface-2)] hover:text-[var(--text-primary)] active:scale-[0.98]",
        link:
          "text-deep-green dark:text-brand underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-8 rounded-full px-3 text-xs",
        lg: "h-12 rounded-full px-6 text-[15px]",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    // Design rule: buttons are always pills — ignore rounded-* overrides from callers.
    const pillClassName = className
      ?.split(/\s+/)
      .filter((c) => !/^(?:[a-z-]+:)*rounded(?:-(?!full)[\w[\]().%-]+)?$/.test(c))
      .join(" ");
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className: pillClassName }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
