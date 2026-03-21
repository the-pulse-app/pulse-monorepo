import { CardContent } from '@/components/ui/card';
import {
  getMoveSectionId,
  headerDescriptions,
  moveSidebarItems,
} from '@/lib/move';
import { SurfaceCard } from '@/pages/shared';

type PageHeaderProps = {
  pathname?: string;
  title?: string;
  description?: string;
  actions?: React.ReactNode;
};

export function PageHeader({
  pathname,
  title,
  description,
  actions,
}: PageHeaderProps) {
  const activeSection = pathname ? getMoveSectionId(pathname) : undefined;
  const activeItem = activeSection
    ? (moveSidebarItems.find((item) => item.id === activeSection) ??
      moveSidebarItems[0])
    : undefined;
  const resolvedTitle = title ?? activeItem?.title ?? '';
  const resolvedDescription =
    description ??
    (activeSection ? headerDescriptions[activeSection] : undefined) ??
    '';

  return (
    <SurfaceCard className="overflow-hidden rounded-[2rem] bg-[radial-gradient(circle_at_top_left,rgba(215,255,58,0.14),transparent_28%),radial-gradient(circle_at_top_right,rgba(143,218,255,0.12),transparent_24%),linear-gradient(180deg,#0f0f0f,#090909)]">
      <CardContent className="p-0">
        <div className="border-b border-white/8 px-6 py-5 sm:px-8 sm:py-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <h1 className="text-[2rem] font-black tracking-tight text-white sm:text-[2.2rem]">
                {resolvedTitle}
              </h1>
              <p className="mt-2 max-w-xl text-sm text-white/55 sm:text-[0.95rem]">
                {resolvedDescription}
              </p>
            </div>
            {actions ? <div className="shrink-0">{actions}</div> : null}
          </div>
        </div>
      </CardContent>
    </SurfaceCard>
  );
}
