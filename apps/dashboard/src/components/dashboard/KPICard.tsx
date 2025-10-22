import { Card, CardContent } from '../ui/card';
import { cn } from '@/lib/utils';
import { ComponentType } from 'react';

interface KPICardProps {
  title: string;
  value: string;
  subtitle: string;
  icon: ComponentType<{ className?: string }>;
  className?: string;
}

export function KPICard({
  title,
  value,
  subtitle,
  icon: Icon,
  className
}: KPICardProps) {
  return (
    <Card className={cn("hover:shadow-md transition-shadow duration-200", className)}>
      <CardContent className="p-4 sm:p-6">
        <div className="flex items-center mb-3 sm:mb-4">
          <div className="p-2 bg-muted rounded-lg">
            <Icon className="h-4 w-4 sm:h-5 sm:w-5 text-muted-foreground" />
          </div>
        </div>

        <div>
          <h3 className="text-xs sm:text-sm font-medium text-muted-foreground mb-1">
            {title}
          </h3>
          <p className="text-xl sm:text-2xl font-bold text-foreground mb-1 truncate">
            {value}
          </p>
          <p className="text-xs sm:text-sm text-muted-foreground">
            {subtitle}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}