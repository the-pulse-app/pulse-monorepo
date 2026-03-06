import { useNavigate, useParams, useSearch } from '@tanstack/react-router';
import { useQueryClient } from '@tanstack/react-query';
import { getActivityAdminControllerGetActivityDetailsQueryKey } from '@pulse/api-client/react';
import {
  SellableForm,
  type EditableSellable,
} from '@/components/forms/SellableForm';

export function SellableCreate() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const params = useParams({
    from: '/activities/$activityId/sellables/create',
  });
  const search = useSearch({
    from: '/activities/$activityId/sellables/create',
  });
  const activityDetails = queryClient.getQueryData<{
    sellables?: EditableSellable[];
  }>(getActivityAdminControllerGetActivityDetailsQueryKey(params.activityId));
  const initialSellable =
    activityDetails?.sellables?.find?.(
      (sellable: { id: string }) => sellable.id === search.sellableId,
    ) ?? undefined;

  const handleSuccess = () => {
    // Navigate back to activity details
    navigate({
      to: '/activities/$activityId',
      params: { activityId: params.activityId },
    });
  };

  const handleCancel = () => {
    navigate({
      to: '/activities/$activityId',
      params: { activityId: params.activityId },
    });
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      {/* <div className="sticky top-0 z-10 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b">
        <div className="flex items-center justify-between p-4 max-w-7xl mx-auto">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleCancel}
              className="h-8 w-8 p-0"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="font-semibold text-lg leading-tight">
                Crear Item de Acceso
              </h1>
              <p className="text-sm text-muted-foreground">
                Añade un nuevo item para la actividad
              </p>
            </div>
          </div>
        </div>
      </div> */}

      {/* Main Content */}
      <div className="p-6">
        <SellableForm
          activityId={params.activityId}
          sellableId={search.sellableId}
          initialSellable={initialSellable}
          onSuccess={handleSuccess}
          onCancel={handleCancel}
        />
      </div>
    </div>
  );
}
