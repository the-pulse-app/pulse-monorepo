import { Badge } from '@/components/ui/badge';
import { DollarSign } from 'lucide-react';

interface SellableCardProps {
  sellable: {
    id: string;
    name: string;
    description?: string | null;
    image?: string | null;
    price: number;
    quantity: number;
    type: string;
    visible: boolean;
    transferable: boolean;
  };
  onEdit?: (sellableId: string) => void;
}

export function SellableCard({ sellable, onEdit }: SellableCardProps) {
  return (
    <div
      className="border rounded-lg p-4 hover:border-primary/50 transition-colors cursor-pointer"
      onClick={() => onEdit?.(sellable.id)}
    >
      {/* Sellable Image */}
      {sellable.image ? (
        <div className="aspect-video rounded-md overflow-hidden mb-3">
          <img
            src={sellable.image}
            alt={sellable.name}
            className="w-full h-full object-cover"
          />
        </div>
      ) : (
        <div className="aspect-video rounded-md bg-muted flex items-center justify-center mb-3">
          <DollarSign className="h-8 w-8 text-muted-foreground" />
        </div>
      )}

      {/* Sellable Info */}
      <div className="space-y-2">
        <h3 className="font-semibold text-sm">{sellable.name}</h3>

        {sellable.description && (
          <p className="text-xs text-muted-foreground line-clamp-2">
            {sellable.description}
          </p>
        )}

        <div className="flex items-center justify-between">
          <span className="font-bold text-primary">${sellable.price}</span>
          <span className="text-xs text-muted-foreground">
            0/{sellable.quantity} vendidos
          </span>
        </div>

        {/* Type badge */}
        <Badge variant="secondary" className="text-xs">
          {sellable.type}
        </Badge>
      </div>
    </div>
  );
}
