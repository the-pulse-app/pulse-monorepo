import React from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  categoryControllerFindAllCategories,
  getCategoryControllerFindAllCategoriesQueryKey,
} from '@pulse/api-client/react';
import DropdownFilter from '../ui/DropdownFilter';

interface CategoryFilterProps {
  selectedCategories: string[];
  onCategoriesChange: (categories: string[]) => void;
}

export default function CategoryFilter({
  selectedCategories,
  onCategoriesChange,
}: CategoryFilterProps) {
  const { data: categoriesData, isPending } = useQuery({
    queryKey: getCategoryControllerFindAllCategoriesQueryKey(),
    queryFn: () => categoryControllerFindAllCategories(),
  });

  const options = categoriesData?.categories?.map(category => ({
    id: category.id,
    label: category.name,
  })) || [];

  return (
    <DropdownFilter
      label="Categorías"
      options={options}
      selectedOptions={selectedCategories}
      onSelectionChange={onCategoriesChange}
      loading={isPending}
    />
  );
}