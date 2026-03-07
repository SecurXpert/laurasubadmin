<<<<<<< HEAD
import { useToast } from "@/hooks/use-toast";
import { Toast, ToastClose, ToastDescription, ToastProvider, ToastTitle, ToastViewport } from "@/components/ui/toast";

export function Toaster() {
  const { toasts } = useToast();
=======
import { useToast } from "@/hooks/use-toast"
import {
  Toast,
  ToastClose,
  ToastDescription,
  ToastProvider,
  ToastTitle,
  ToastViewport,
} from "@/components/ui/toast"

export function Toaster() {
  const { toasts } = useToast()
>>>>>>> bfc405e4bf0b53f69c093d263d1a4cede4a3b7c1

  return (
    <ToastProvider>
      {toasts.map(function ({ id, title, description, action, ...props }) {
        return (
          <Toast key={id} {...props}>
            <div className="grid gap-1">
              {title && <ToastTitle>{title}</ToastTitle>}
<<<<<<< HEAD
              {description && <ToastDescription>{description}</ToastDescription>}
=======
              {description && (
                <ToastDescription>{description}</ToastDescription>
              )}
>>>>>>> bfc405e4bf0b53f69c093d263d1a4cede4a3b7c1
            </div>
            {action}
            <ToastClose />
          </Toast>
<<<<<<< HEAD
        );
      })}
      <ToastViewport />
    </ToastProvider>
  );
=======
        )
      })}
      <ToastViewport />
    </ToastProvider>
  )
>>>>>>> bfc405e4bf0b53f69c093d263d1a4cede4a3b7c1
}
