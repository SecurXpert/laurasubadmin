<<<<<<< HEAD
import * as React from "react";
import * as ProgressPrimitive from "@radix-ui/react-progress";

import { cn } from "@/lib/utils";
=======
import * as React from "react"
import * as ProgressPrimitive from "@radix-ui/react-progress"

import { cn } from "@/lib/utils"
>>>>>>> bfc405e4bf0b53f69c093d263d1a4cede4a3b7c1

const Progress = React.forwardRef<
  React.ElementRef<typeof ProgressPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof ProgressPrimitive.Root>
>(({ className, value, ...props }, ref) => (
  <ProgressPrimitive.Root
    ref={ref}
<<<<<<< HEAD
    className={cn("relative h-4 w-full overflow-hidden rounded-full bg-secondary", className)}
=======
    className={cn(
      "relative h-4 w-full overflow-hidden rounded-full bg-secondary",
      className
    )}
>>>>>>> bfc405e4bf0b53f69c093d263d1a4cede4a3b7c1
    {...props}
  >
    <ProgressPrimitive.Indicator
      className="h-full w-full flex-1 bg-primary transition-all"
      style={{ transform: `translateX(-${100 - (value || 0)}%)` }}
    />
  </ProgressPrimitive.Root>
<<<<<<< HEAD
));
Progress.displayName = ProgressPrimitive.Root.displayName;

export { Progress };
=======
))
Progress.displayName = ProgressPrimitive.Root.displayName

export { Progress }
>>>>>>> bfc405e4bf0b53f69c093d263d1a4cede4a3b7c1
