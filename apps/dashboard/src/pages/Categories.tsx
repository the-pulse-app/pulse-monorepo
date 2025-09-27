import { useState, useEffect } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Plus, Search, Expand, Edit, Trash2, Tag } from 'lucide-react';
import { CategoryForm } from '@/components/CategoryForm';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreHorizontal } from 'lucide-react';

import {
  useCategoryControllerFindAllCategories,
  useCategoryAdminControllerDeleteCategory,
} from '@pulse/api-client/react';

export function Categories() {
  const navigate = useNavigate();
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<any>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Get all categories
  const {
    data: categoriesData,
    isPending: categoriesPending,
    error: categoriesError,
    refetch: refetchCategories,
  } = useCategoryControllerFindAllCategories();

  const deleteCategoryMutation = useCategoryAdminControllerDeleteCategory();

  useEffect(() => {
    const checkIfMobile = () => {
      setIsMobile(window.innerWidth < 768); // md breakpoint
    };

    checkIfMobile();
    window.addEventListener('resize', checkIfMobile);

    return () => window.removeEventListener('resize', checkIfMobile);
  }, []);

  // Map API data to UI format
  const mappedCategories =
    categoriesData?.categories?.map((category: any) => ({
      id: category.id,
      name: category.name,
      description: category.description || 'Sin descripción',
      icon: category.icon,
      activitiesCount: category.activitiesCount || 0,
    })) || [];

  // Filter categories based on search term
  const filteredCategories = mappedCategories.filter((category) =>
    category.name.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const handleCreateClick = () => {
    if (isMobile) {
      navigate({ to: '/categories/new' });
    } else {
      setIsPopoverOpen(true);
    }
  };

  const handleExpandClick = () => {
    setIsPopoverOpen(false);
    navigate({ to: '/categories/new' });
  };

  const handleFormSubmit = async () => {
    // Refresh categories list
    await refetchCategories();
    setIsPopoverOpen(false);
  };

  const handleFormCancel = () => {
    setIsPopoverOpen(false);
  };

  const handleEditCategory = (category: any) => {
    setEditingCategory(category);
    setIsEditDialogOpen(true);
  };

  const handleDeleteCategory = async (categoryId: string) => {
    if (confirm('¿Estás seguro de que quieres eliminar esta categoría?')) {
      try {
        await deleteCategoryMutation.mutateAsync({ id: categoryId });
        await refetchCategories();
      } catch (error) {
        alert('Error al eliminar la categoría');
      }
    }
  };

  // Show error state
  if (categoriesError) {
    return (
      <div className="text-center p-8">
        <p className="text-red-500">Error al cargar las categorías</p>
        <Button onClick={() => refetchCategories()} className="mt-4">
          Reintentar
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold">Categorías</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Gestiona las categorías de actividades
          </p>
        </div>
        {isMobile ? (
          <Button onClick={handleCreateClick}>
            <Plus className="h-4 w-4 mr-2" />
            Crear Categoría
          </Button>
        ) : (
          <Popover open={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
            <PopoverTrigger asChild>
              <Button onClick={handleCreateClick}>
                <Plus className="h-4 w-4 mr-2" />
                Crear Categoría
              </Button>
            </PopoverTrigger>
            <PopoverContent
              className="w-[95vw] max-w-[600px] p-0 max-h-[80vh] overflow-y-auto"
              side="top"
              align="end"
            >
              <div className="relative">
                <Button
                  variant="ghost"
                  size="sm"
                  className="absolute top-2 right-2 z-10"
                  onClick={handleExpandClick}
                >
                  <Expand className="h-4 w-4" />
                </Button>
                <CategoryForm
                  onSubmit={handleFormSubmit}
                  onCancel={handleFormCancel}
                />
              </div>
            </PopoverContent>
          </Popover>
        )}
      </div>

      {/* Search */}
      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            placeholder="Buscar categoría..."
            className="pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Category Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 max-w-[100em] mx-auto">
        {categoriesPending ? (
          // Show skeleton cards while loading
          Array.from({ length: 6 }).map((_, index) => (
            <Card key={index}>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <Skeleton className="h-8 w-8 rounded-full" />
                  <Skeleton className="h-4 w-4" />
                </div>
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-full" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-6 w-1/2" />
              </CardContent>
            </Card>
          ))
        ) : filteredCategories.length === 0 ? (
          <div className="col-span-full text-center py-12">
            <div className="flex flex-col items-center gap-4">
              <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center">
                <Tag className="w-8 h-8 text-muted-foreground" />
              </div>
              <div>
                <h3 className="text-lg font-semibold">
                  {searchTerm
                    ? 'No se encontraron categorías'
                    : 'No hay categorías aún'}
                </h3>
                <p className="text-muted-foreground">
                  {searchTerm
                    ? 'Intenta con otro término de búsqueda'
                    : 'Crea tu primera categoría para comenzar'}
                </p>
              </div>
              {!searchTerm && (
                <Button onClick={handleCreateClick}>
                  <Plus className="w-4 h-4 mr-2" />
                  Crear categoría
                </Button>
              )}
            </div>
          </div>
        ) : (
          filteredCategories.map((category) => (
            <Card
              key={category.id}
              className="hover:shadow-md transition-shadow"
            >
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {category.icon ? (
                      <img
                        src={category.icon}
                        alt={category.name}
                        className="w-8 h-8 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-8 h-8 bg-muted rounded-full flex items-center justify-center">
                        <Tag className="w-4 h-4 text-muted-foreground" />
                      </div>
                    )}
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                        <MoreHorizontal className="h-4 w-4" />
                        <span className="sr-only">Abrir menú</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem
                        onClick={() => handleEditCategory(category)}
                      >
                        <Edit className="mr-2 h-4 w-4" />
                        Editar
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => handleDeleteCategory(category.id)}
                        className="text-red-600"
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Eliminar
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
                <CardTitle className="text-lg">{category.name}</CardTitle>
                <CardDescription className="text-sm">
                  {category.description}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Badge variant="secondary" className="text-xs">
                  {category.activitiesCount} actividades
                </Badge>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Edit Category Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Editar Categoría</DialogTitle>
          </DialogHeader>
          {editingCategory && (
            <CategoryForm
              initialData={{
                id: editingCategory.id,
                name: editingCategory.name,
                description: editingCategory.description,
                icon: editingCategory.icon,
              }}
              onSubmit={async () => {
                setIsEditDialogOpen(false);
                setEditingCategory(null);
                await refetchCategories();
              }}
              onCancel={() => {
                setIsEditDialogOpen(false);
                setEditingCategory(null);
              }}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
