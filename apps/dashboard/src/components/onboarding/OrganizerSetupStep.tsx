import type { Dispatch, SetStateAction } from 'react';
import { useRef } from 'react';
import { Upload } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Separator } from '../ui/separator';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import type { OnboardingFormData } from './types';

interface OrganizerSetupStepProps {
  formData: OnboardingFormData;
  categories?: Array<{ id: string; name: string }>;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
  onBack?: () => void;
  onFormDataChange: Dispatch<SetStateAction<OnboardingFormData>>;
  onAvatarChange?: (event: React.ChangeEvent<HTMLInputElement>) => void;
  isUploading?: boolean;
  title?: string;
  description?: string;
  submitLabel?: string;
}

export function OrganizerSetupStep({
  formData,
  categories,
  onSubmit,
  onBack,
  onFormDataChange,
  onAvatarChange,
  isUploading = false,
  title,
  description,
  submitLabel = 'Continue',
}: OrganizerSetupStepProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-xl font-semibold">
          {title ?? 'Tell us about your organization'}
        </h2>
        <p className="text-sm text-muted-foreground">
          {description ??
            'Provide details about your organization to help people discover and connect with your activities.'}
        </p>
      </div>

      <Separator />

      <div className="space-y-6">
        <div className="space-y-4">
          <h3 className="text-lg font-medium">Basic Information</h3>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="orgName">Organization Name *</Label>
              <Input
                id="orgName"
                value={formData.organizationName || ''}
                onChange={(event) =>
                  onFormDataChange((prev) => ({
                    ...prev,
                    organizationName: event.target.value,
                  }))
                }
                placeholder="e.g., Mountain Adventures Club"
                required
              />
            </div>

            {onAvatarChange && (
              <div className="space-y-2">
                <Label>Organization Logo</Label>
                <div className="flex items-center gap-4">
                  <Avatar className="h-16 w-16">
                    <AvatarImage
                      src={formData.organizationAvatar}
                      alt="Organization logo"
                    />
                    <AvatarFallback className="text-lg">
                      {formData.organizationName?.charAt(0)?.toUpperCase() ||
                        'O'}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={isUploading}
                      className="flex items-center gap-2"
                    >
                      <Upload className="h-4 w-4" />
                      {isUploading ? 'Uploading...' : 'Upload Logo'}
                    </Button>
                    <p className="text-xs text-muted-foreground">
                      JPG, PNG up to 5MB
                    </p>
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={onAvatarChange}
                    className="hidden"
                  />
                </div>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="orgDescription">Description</Label>
              <Textarea
                id="orgDescription"
                value={formData.organizationDescription || ''}
                onChange={(event) =>
                  onFormDataChange((prev) => ({
                    ...prev,
                    organizationDescription: event.target.value,
                  }))
                }
                placeholder="Tell us about your organization..."
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="favoriteCategory">
                Favorite Activity Category
              </Label>
              <Select
                value={formData.favoriteCategoryId || ''}
                onValueChange={(value) =>
                  onFormDataChange((prev) => ({
                    ...prev,
                    favoriteCategoryId: value,
                  }))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a category" />
                </SelectTrigger>
                <SelectContent>
                  {categories?.map((category) => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        <Separator />

        <div className="space-y-4">
          <h3 className="text-lg font-medium">Contact Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="orgPhone">Phone</Label>
              <Input
                id="orgPhone"
                value={formData.organizationPhone || ''}
                onChange={(event) =>
                  onFormDataChange((prev) => ({
                    ...prev,
                    organizationPhone: event.target.value,
                  }))
                }
                placeholder="+1234567890"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="orgEmail">Contact Email</Label>
              <Input
                id="orgEmail"
                type="email"
                value={formData.organizationEmail || ''}
                onChange={(event) =>
                  onFormDataChange((prev) => ({
                    ...prev,
                    organizationEmail: event.target.value,
                  }))
                }
                placeholder="contact@example.com"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="orgWebsite">Website</Label>
            <Input
              id="orgWebsite"
              value={formData.organizationWebsite || ''}
              onChange={(event) =>
                onFormDataChange((prev) => ({
                  ...prev,
                  organizationWebsite: event.target.value,
                }))
              }
              placeholder="https://example.com"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="orgAddress">Address</Label>
            <Input
              id="orgAddress"
              value={formData.organizationAddress || ''}
              onChange={(event) =>
                onFormDataChange((prev) => ({
                  ...prev,
                  organizationAddress: event.target.value,
                }))
              }
              placeholder="123 Main St, City, Country"
            />
          </div>
        </div>

        <Separator />

        <div className="space-y-4">
          <h3 className="text-lg font-medium">Social Media</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="instagram">Instagram</Label>
              <Input
                id="instagram"
                value={formData.organizationSocialLinks?.instagram || ''}
                onChange={(event) =>
                  onFormDataChange((prev) => ({
                    ...prev,
                    organizationSocialLinks: {
                      ...prev.organizationSocialLinks,
                      instagram: event.target.value,
                    },
                  }))
                }
                placeholder="https://instagram.com/yourorg"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="facebook">Facebook</Label>
              <Input
                id="facebook"
                value={formData.organizationSocialLinks?.facebook || ''}
                onChange={(event) =>
                  onFormDataChange((prev) => ({
                    ...prev,
                    organizationSocialLinks: {
                      ...prev.organizationSocialLinks,
                      facebook: event.target.value,
                    },
                  }))
                }
                placeholder="https://facebook.com/yourorg"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-between">
        {onBack ? (
          <Button type="button" variant="outline" onClick={onBack}>
            Back
          </Button>
        ) : (
          <span />
        )}
        <Button type="submit">{submitLabel}</Button>
      </div>
    </form>
  );
}
