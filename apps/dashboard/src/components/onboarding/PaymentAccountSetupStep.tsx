import { AlertCircle, CheckCircle2, LinkIcon, WalletCards } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Label } from '../ui/label';
import { RadioGroup, RadioGroupItem } from '../ui/radio-group';

type PaymentChoice = 'link_mercadopago' | 'pulse_native';
type MPIntegrationStatus = 'linked' | 'pending' | 'error' | 'revoked' | string;

interface PaymentAccountSetupStepProps {
  selectedChoice?: PaymentChoice;
  platformRate: number;
  marketplaceRate: number;
  mpStatus: MPIntegrationStatus;
  showManualLinkFallback?: boolean;
  isStatusLoading: boolean;
  isLinking: boolean;
  onChoiceChange: (value: PaymentChoice) => void;
  onBack: () => void;
  onContinue: () => void;
  onLinkMercadoPago: () => void;
}

const toPercent = (rate: number) => `${Math.round(rate * 100)}%`;

const getStatusBadge = (status: MPIntegrationStatus) => {
  switch (status) {
    case 'linked':
      return (
        <Badge className="bg-green-100 text-green-800 hover:bg-green-100">
          Vinculado
        </Badge>
      );
    case 'pending':
      return <Badge variant="secondary">Pendiente</Badge>;
    case 'error':
      return <Badge variant="destructive">Error</Badge>;
    case 'revoked':
      return <Badge variant="outline">Revocado</Badge>;
    default:
      return <Badge variant="outline">Sin vincular</Badge>;
  }
};

export function PaymentAccountSetupStep({
  selectedChoice,
  platformRate,
  marketplaceRate,
  mpStatus,
  showManualLinkFallback = false,
  isStatusLoading,
  isLinking,
  onChoiceChange,
  onBack,
  onContinue,
  onLinkMercadoPago,
}: PaymentAccountSetupStepProps) {
  const canContinue = Boolean(selectedChoice);

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-xl font-semibold">Configuración de cobros</h2>
        <p className="text-sm text-muted-foreground">
          Elige cómo quieres cobrar tus ventas. Puedes continuar con Pulse o
          vincular tu MercadoPago para obtener una comisión menor.
        </p>
      </div>

      <Alert>
        <WalletCards className="h-4 w-4" />
        <AlertTitle>Diferencia clave</AlertTitle>
        <AlertDescription>
          Si vinculas tu cuenta de MercadoPago, además de pagar una comisión
          menor, puedes gestionar desde MercadoPago cuándo se libera tu dinero.
        </AlertDescription>
      </Alert>

      <RadioGroup
        value={selectedChoice}
        onValueChange={(value) => onChoiceChange(value as PaymentChoice)}
        className="space-y-3"
      >
        <Card
          className={`cursor-pointer border-2 transition-colors ${
            selectedChoice === 'link_mercadopago'
              ? 'border-primary'
              : 'border-border'
          }`}
          onClick={() => onChoiceChange('link_mercadopago')}
        >
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center justify-between">
              <span>Vincular mi MercadoPago</span>
              <span className="text-sm text-muted-foreground">
                Comisión: {toPercent(marketplaceRate)}
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 pt-0">
            <div className="flex items-start gap-2">
              <RadioGroupItem value="link_mercadopago" id="link_mercadopago" />
              <Label htmlFor="link_mercadopago" className="cursor-pointer">
                Recibe pagos con tu propia cuenta y controla la liberación de
                fondos desde MercadoPago.
              </Label>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">
                Estado de vinculación:
              </span>
              {isStatusLoading ? (
                <Badge variant="secondary">Cargando...</Badge>
              ) : (
                getStatusBadge(mpStatus)
              )}
            </div>
            <Button
              type="button"
              variant="outline"
              onClick={onLinkMercadoPago}
              disabled={isLinking}
              className="w-full"
            >
              <LinkIcon className="h-4 w-4 mr-2" />
              {isLinking ? 'Abriendo MercadoPago...' : 'Vincular MercadoPago ahora'}
            </Button>
            {showManualLinkFallback && (
              <p className="text-xs text-muted-foreground text-center">
                Si la pestaña no abre automáticamente,{' '}
                <button
                  type="button"
                  onClick={onLinkMercadoPago}
                  disabled={isLinking}
                  className="text-primary underline disabled:opacity-60"
                >
                  toca este link
                </button>
                .
              </p>
            )}
          </CardContent>
        </Card>

        <Card
          className={`cursor-pointer border-2 transition-colors ${
            selectedChoice === 'pulse_native' ? 'border-primary' : 'border-border'
          }`}
          onClick={() => onChoiceChange('pulse_native')}
        >
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center justify-between">
              <span>Usar cuenta nativa de Pulse</span>
              <span className="text-sm text-muted-foreground">
                Comisión: {toPercent(platformRate)}
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="flex items-start gap-2">
              <RadioGroupItem value="pulse_native" id="pulse_native" />
              <Label htmlFor="pulse_native" className="cursor-pointer">
                Empieza ahora sin vincular cuenta. Podrás conectar MercadoPago
                más adelante desde Configuración.
              </Label>
            </div>
          </CardContent>
        </Card>
      </RadioGroup>

      {selectedChoice === 'link_mercadopago' && mpStatus === 'linked' && (
        <Alert className="border-green-400 text-green-400">
          <CheckCircle2 className="h-4 w-4" />
          <AlertDescription>
            Tu cuenta de MercadoPago ya está vinculada y lista para cobrar.
          </AlertDescription>
        </Alert>
      )}

      {!canContinue && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Selecciona una opción para continuar.
          </AlertDescription>
        </Alert>
      )}

      <div className="flex justify-between">
        <Button type="button" variant="outline" onClick={onBack}>
          Atrás
        </Button>
        <Button type="button" onClick={onContinue} disabled={!canContinue}>
          Continuar
        </Button>
      </div>
    </div>
  );
}
