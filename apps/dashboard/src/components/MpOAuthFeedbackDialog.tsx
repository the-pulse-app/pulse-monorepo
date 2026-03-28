import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from './ui/dialog';
import { Button } from './ui/button';
import { CircleCheck, CircleAlert } from 'lucide-react';

interface MpOAuthFeedbackDialogProps {
  status: 'success' | 'error' | null;
  reason?: string;
  onDismiss: () => void;
}

export function MpOAuthFeedbackDialog({
  status,
  reason,
  onDismiss,
}: MpOAuthFeedbackDialogProps) {
  if (!status) return null;

  const isSuccess = status === 'success';

  return (
    <Dialog open onOpenChange={onDismiss}>
      <DialogContent className="max-w-sm text-center sm:text-center">
        <DialogHeader className="items-center sm:text-center">
          <div
            className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full ${
              isSuccess
                ? 'bg-primary/15 text-primary'
                : 'bg-destructive/15 text-destructive'
            }`}
          >
            {isSuccess ? (
              <CircleCheck className="h-8 w-8" />
            ) : (
              <CircleAlert className="h-8 w-8" />
            )}
          </div>
          <DialogTitle className="text-xl pt-2">
            {isSuccess
              ? 'Cuenta vinculada con éxito'
              : 'No se pudo vincular la cuenta'}
          </DialogTitle>
          <DialogDescription className="text-sm">
            {isSuccess
              ? 'Tu cuenta de MercadoPago fue vinculada correctamente. Ya podés recibir pagos a través de la plataforma.'
              : reason
                ? `Ocurrió un error al vincular tu cuenta: ${reason}`
                : 'Ocurrió un error al vincular tu cuenta de MercadoPago. Por favor, intentá de nuevo.'}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="sm:justify-center pt-2">
          <Button
            onClick={onDismiss}
            variant={isSuccess ? 'default' : 'outline'}
            className="min-w-[120px]"
          >
            {isSuccess ? 'Entendido' : 'Cerrar'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
