<<<<<<< HEAD
import * as React from "react";
import * as SliderPrimitive from "@radix-ui/react-slider";

import { cn } from "@/lib/utils";
=======
import * as React from "react"
import * as SliderPrimitive from "@radix-ui/react-slider"

import { cn } from "@/lib/utils"
>>>>>>> bfc405e4bf0b53f69c093d263d1a4cede4a3b7c1

const Slider = React.forwardRef<
  React.ElementRef<typeof SliderPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof SliderPrimitive.Root>
>(({ className, ...props }, ref) => (
  <SliderPrimitive.Root
    ref={ref}
<<<<<<< HEAD
    className={cn("relative flex w-full touch-none select-none items-center", className)}
=======
    className={cn(
      "relative flex w-full touch-none select-none items-center",
      className
    )}
>>>>>>> bfc405e4bf0b53f69c093d263d1a4cede4a3b7c1
    {...props}
  >
    <SliderPrimitive.Track className="relative h-2 w-full grow overflow-hidden rounded-full bg-secondary">
      <SliderPrimitive.Range className="absolute h-full bg-primary" />
    </SliderPrimitive.Track>
    <SliderPrimitive.Thumb className="block h-5 w-5 rounded-full border-2 border-primary bg-background ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50" />
  </SliderPrimitive.Root>
<<<<<<< HEAD
));
Slider.displayName = SliderPrimitive.Root.displayName;

export { Slider };
=======
))
Slider.displayName = SliderPrimitive.Root.displayName

export { Slider }
>>>>>>> bfc405e4bf0b53f69c093d263d1a4cede4a3b7c1
