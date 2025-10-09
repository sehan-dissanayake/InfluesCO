import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const spinnerVariants = cva(
  "animate-spin rounded-full border-solid",
  {
    variants: {
      size: {
        sm: "h-4 w-4 border-2",
        default: "h-6 w-6 border-2",
        lg: "h-8 w-8 border-2",
        xl: "h-12 w-12 border-4",
      },
      variant: {
        default: "border-gray-300 border-t-primary",
        primary: "border-primary/20 border-t-primary",
        secondary: "border-secondary/20 border-t-secondary",
        muted: "border-muted border-t-foreground",
        destructive: "border-destructive/20 border-t-destructive",
      },
    },
    defaultVariants: {
      size: "default",
      variant: "default",
    },
  }
)

export interface SpinnerProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof spinnerVariants> {
  text?: string;
  overlay?: boolean;
}

const Spinner = React.forwardRef<HTMLDivElement, SpinnerProps>(
  ({ className, size, variant, text, overlay = false, ...props }, ref) => {
    const spinnerElement = (
      <div
        ref={ref}
        className={cn(spinnerVariants({ size, variant, className }))}
        {...props}
      />
    );

    if (text) {
      return (
        <div className="flex flex-col items-center justify-center gap-2">
          {spinnerElement}
          <span className="text-sm text-muted-foreground">{text}</span>
        </div>
      );
    }

    if (overlay) {
      return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
          <div className="flex flex-col items-center justify-center gap-2">
            {spinnerElement}
            {text && <span className="text-sm text-muted-foreground">{text}</span>}
          </div>
        </div>
      );
    }

    return spinnerElement;
  }
);

Spinner.displayName = "Spinner";

// Loading overlay component for full-screen loading
export const LoadingOverlay: React.FC<{
  isLoading: boolean;
  text?: string;
  children: React.ReactNode;
}> = ({ isLoading, text, children }) => {
  if (!isLoading) return <>{children}</>;

  return (
    <div className="relative">
      {children}
      <div className="absolute inset-0 z-10 flex items-center justify-center bg-background/80 backdrop-blur-sm">
        <div className="flex flex-col items-center justify-center gap-2">
          <Spinner size="lg" variant="primary" />
          {text && <span className="text-sm text-muted-foreground">{text}</span>}
        </div>
      </div>
    </div>
  );
};

// Button loading state component
export const ButtonSpinner: React.FC<{
  isLoading: boolean;
  children?: React.ReactNode;
  loadingText?: string;
}> = ({ isLoading, children, loadingText }) => {
  if (!isLoading) return <>{children}</>;

  return (
    <>
      <Spinner size="sm" variant="default" />
      {loadingText || "Loading..."}
    </>
  );
};

// Page loading component
export const PageLoader: React.FC<{
  text?: string;
}> = ({ text = "Loading..." }) => {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="flex flex-col items-center justify-center gap-4">
        <Spinner size="xl" variant="primary" />
        <span className="text-lg text-muted-foreground">{text}</span>
      </div>
    </div>
  );
};

// Card loading skeleton
export const CardSkeleton: React.FC<{
  className?: string;
}> = ({ className }) => {
  return (
    <div className={cn("animate-pulse", className)}>
      <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
      <div className="h-3 bg-muted rounded w-1/2 mb-4"></div>
      <div className="h-20 bg-muted rounded"></div>
    </div>
  );
};

// List loading skeleton
export const ListSkeleton: React.FC<{
  count?: number;
  className?: string;
}> = ({ count = 3, className }) => {
  return (
    <div className={cn("space-y-3", className)}>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="animate-pulse flex items-center space-x-4">
          <div className="h-10 w-10 bg-muted rounded-full"></div>
          <div className="flex-1 space-y-2">
            <div className="h-4 bg-muted rounded w-3/4"></div>
            <div className="h-3 bg-muted rounded w-1/2"></div>
          </div>
        </div>
      ))}
    </div>
  );
};

export { Spinner, spinnerVariants };
