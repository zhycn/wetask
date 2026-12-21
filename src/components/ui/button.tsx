import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";

const buttonVariants = cva(
  "group/button inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full border border-transparent bg-clip-padding whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-[0.985] disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-primary font-semibold text-primary-foreground hover:brightness-105",
        outline:
          "border-border bg-raised font-medium text-ink hover:border-line-strong hover:bg-sunken/60",
        secondary: "bg-ink font-semibold text-paper hover:opacity-85",
        ghost: "font-medium text-ink-soft hover:bg-sunken hover:text-ink",
        soft: "border-brand/25 bg-brand-soft font-medium text-brand-solid hover:border-brand/40",
        destructive:
          "bg-destructive font-semibold text-destructive-foreground hover:brightness-105",
        "destructive-ghost": "font-medium text-ink-faint hover:bg-sunken hover:text-destructive",
        link: "font-medium text-ink-soft underline-offset-4 hover:text-ink hover:underline",
      },
      size: {
        xs: "h-7 gap-1 px-2.5 text-[11px] [&_svg:not([class*='size-'])]:size-3",
        sm: "h-8 gap-1.5 px-3 text-[11.5px] [&_svg:not([class*='size-'])]:size-3.5",
        default: "h-9 gap-2 px-3.5 text-[12.5px] [&_svg:not([class*='size-'])]:size-4",
        md: "h-10 gap-2 px-4 text-[13px] [&_svg:not([class*='size-'])]:size-4",
        lg: "h-11 gap-2 px-4 text-[13px] [&_svg:not([class*='size-'])]:size-4",
        xl: "h-12 gap-2.5 px-5 text-[15px] [&_svg:not([class*='size-'])]:size-[18px]",
        icon: "size-8 [&_svg:not([class*='size-'])]:size-4",
        "icon-xs": "size-6 [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-7 [&_svg:not([class*='size-'])]:size-3.5",
        "icon-lg": "size-9 [&_svg:not([class*='size-'])]:size-4",
        "icon-xl": "size-11 [&_svg:not([class*='size-'])]:size-[18px]",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
