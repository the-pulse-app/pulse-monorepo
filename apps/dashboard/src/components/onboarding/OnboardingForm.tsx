import { useState, useEffect } from 'react';
import { Button } from '../ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../ui/card';
import { Progress } from '../ui/progress';
import { RadioGroup, RadioGroupItem } from '../ui/radio-group';
import { Label } from '../ui/label';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Separator } from '../ui/separator';
import { Badge } from '../ui/badge';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import { AlertCircle, CheckCircle, Upload, X } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import {
  useProfileAdminControllerCreateOrganizer,
  useCategoryControllerFindAllCategories,
  useOrganizationControllerCreate,
  useUploadsControllerUploadImage,
  type ProfileControllerGetMyProfileQueryResult,
} from '@pulse/api-client/react';
import { ImageCropper, type FileWithPreview } from '../ui/image-crop';

type UserType = 'organizer' | 'collaborator';

interface OnboardingFormData {
  // Step 1: User Profile Setup
  userType: UserType;
  displayName: string;
  avatar: string;

  // Step 2A: Organizer Data
  organizationName?: string;
  organizationPhone?: string;
  organizationEmail?: string;
  organizationWebsite?: string;
  organizationAddress?: string;
  organizationDescription?: string;
  organizationSocialLinks?: {
    instagram?: string;
    facebook?: string;
    twitter?: string;
    linkedin?: string;
  };
  favoriteCategoryId?: string;

  // Step 2B: Collaborator Data (stubbed for now)
  searchQuery?: string;
  skipSearch?: boolean;
}

interface OnboardingFormProps {
  onComplete?: () => void;
  onCancel?: () => void;
  existingProfile?: ProfileControllerGetMyProfileQueryResult;
}

export function OnboardingForm({
  onComplete,
  onCancel,
  existingProfile,
}: OnboardingFormProps) {
  const { user: _user } = useAuth();
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasExistingProfile, setHasExistingProfile] = useState(false);
  const [selectedFile, setSelectedFile] = useState<FileWithPreview | null>(
    null,
  );
  const [dialogOpen, setDialogOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<{
    type: 'profile' | 'organization' | 'general';
    title: string;
    message: string;
  } | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [formData, setFormData] = useState<OnboardingFormData>({
    userType: 'organizer',
    displayName: '',
    avatar: '',
    organizationName: '',
    organizationPhone: '',
    organizationEmail: '',
    organizationWebsite: '',
    organizationAddress: '',
    organizationDescription: '',
    organizationSocialLinks: {
      instagram: '',
      facebook: '',
      twitter: '',
      linkedin: '',
    },
    favoriteCategoryId: '', // Will be set when categories load
    searchQuery: '',
    skipSearch: false,
  });

  const { mutateAsync: createProfile } =
    useProfileAdminControllerCreateOrganizer();
  const { mutateAsync: createOrganization } = useOrganizationControllerCreate();
  const { data: categories } = useCategoryControllerFindAllCategories();
  const uploadImageMutation = useUploadsControllerUploadImage();

  // Calculate total steps and progress based on whether user has existing profile
  const totalSteps = hasExistingProfile ? 2 : 3;
  const adjustedCurrentStep = hasExistingProfile
    ? currentStep - 1
    : currentStep;
  const progress = (adjustedCurrentStep / totalSteps) * 100;

  // Check for existing profile and populate form data
  useEffect(() => {
    if (existingProfile) {
      const profile = existingProfile;
      setHasExistingProfile(true);

      // Start at step 2 if user already has a profile
      setCurrentStep(2);

      // Populate form data with existing profile information
      setFormData((prev) => ({
        ...prev,
        displayName: profile.name || prev.displayName,
        userType:
          profile.type === 'customer'
            ? 'collaborator'
            : (profile.type as UserType) || prev.userType,
        // Keep other organization data as default since user might want to create new organization
      }));
    }
  }, [existingProfile]);

  // Auto-select first category when categories load
  useEffect(() => {
    if (categories?.categories?.length && !formData.favoriteCategoryId) {
      setFormData((prev) => ({
        ...prev,
        favoriteCategoryId: categories.categories[0].id,
      }));
    }
  }, [categories, formData.favoriteCategoryId]);

  // Clear errors when navigating between steps
  const clearAlerts = () => {
    setError(null);
    setSuccess(null);
  };

  // Image upload handling functions
  const handleImageUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    if (file) {
      // Check file size (5MB = 5 * 1024 * 1024 bytes)
      if (file.size > 5 * 1024 * 1024) {
        setError({
          type: 'general',
          title: 'File Too Large',
          message: 'El archivo es demasiado grande. El tamaño máximo es 5MB.',
        });
        return;
      }

      // Create FileWithPreview
      const preview = URL.createObjectURL(file);
      const fileWithPreview = Object.assign(file, {
        preview,
      }) as FileWithPreview;

      setSelectedFile(fileWithPreview);
      setDialogOpen(true);
    }
  };

  const handleImageCrop = async (croppedImageUrl: string) => {
    try {
      setIsUploading(true);
      setDialogOpen(false);

      // Convert cropped image to file and upload
      const response = await fetch(croppedImageUrl);
      const blob = await response.blob();
      const file = new File([blob], 'avatar.jpg', { type: blob.type });

      const uploadResult = await uploadImageMutation.mutateAsync({
        data: { file },
      });

      // Update form data with uploaded URL
      setFormData((prev) => ({
        ...prev,
        avatar: uploadResult.publicUrl || croppedImageUrl,
      }));

      // Cleanup
      if (selectedFile) {
        URL.revokeObjectURL(selectedFile.preview);
      }
      setSelectedFile(null);
    } catch (error) {
      console.error('Error uploading avatar:', error);
      setError({
        type: 'general',
        title: 'Upload Failed',
        message: 'Error al subir la imagen. Inténtalo de nuevo.',
      });
    } finally {
      setIsUploading(false);
    }
  };

  // Step 1: Handle user type selection and name input
  const handleStep1Submit = (e: React.FormEvent) => {
    e.preventDefault();
    clearAlerts();

    // Validation
    if (!formData.displayName.trim()) {
      setError({
        type: 'general',
        title: 'Validation Error',
        message: 'Please enter your display name to continue.',
      });
      return;
    }

    if (formData.displayName.trim().length < 2) {
      setError({
        type: 'general',
        title: 'Validation Error',
        message: 'Display name must be at least 2 characters long.',
      });
      return;
    }

    setCurrentStep(2);
  };

  // Step 2A: Handle organizer form submission
  const handleOrganizerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    clearAlerts();

    // Validation
    if (!formData.organizationName?.trim()) {
      setError({
        type: 'organization',
        title: 'Validation Error',
        message: 'Please enter your organization name to continue.',
      });
      return;
    }

    if (formData.organizationName.trim().length < 2) {
      setError({
        type: 'organization',
        title: 'Validation Error',
        message: 'Organization name must be at least 2 characters long.',
      });
      return;
    }

    // Validate email format if provided
    if (formData.organizationEmail?.trim()) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.organizationEmail.trim())) {
        setError({
          type: 'organization',
          title: 'Validation Error',
          message: 'Please enter a valid email address.',
        });
        return;
      }
    }

    // Validate website format if provided
    if (formData.organizationWebsite?.trim()) {
      try {
        new URL(formData.organizationWebsite.trim());
      } catch {
        setError({
          type: 'organization',
          title: 'Validation Error',
          message:
            'Please enter a valid website URL (e.g., https://example.com).',
        });
        return;
      }
    }

    setCurrentStep(3);
  };

  // Step 2B: Handle collaborator form submission
  const handleCollaboratorSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    clearAlerts();
    setCurrentStep(3);
  };

  // Helper function to parse API error messages
  const parseErrorMessage = (error: any): string => {
    if (error?.response?.data?.message) {
      return Array.isArray(error.response.data.message)
        ? error.response.data.message.join(', ')
        : error.response.data.message;
    }
    if (error?.message) {
      return error.message;
    }
    return 'An unexpected error occurred. Please try again.';
  };

  // Step 3: Final submission
  const handleFinalSubmit = async () => {
    setIsSubmitting(true);
    setError(null);
    setSuccess(null);

    try {
      if (!hasExistingProfile) {
        try {
          await createProfile({
            data: {
              userId: _user?.id,
              name: formData.displayName,
              type:
                formData.userType === 'collaborator'
                  ? 'customer'
                  : formData.userType,
              // TODO: Add avatar support once API client is regenerated
            },
          });
        } catch (profileError) {
          console.error('Profile creation error:', profileError);
          setError({
            type: 'profile',
            title: 'Profile Creation Failed',
            message: parseErrorMessage(profileError),
          });
          return; // Stop execution if profile creation fails
        }
      }

      if (formData.userType === 'organizer' && formData.organizationName) {
        try {
          // Prepare social links object, filtering out empty values
          const socialLinks: Record<string, string> = {};
          if (formData.organizationSocialLinks?.instagram?.trim()) {
            socialLinks.instagram = formData.organizationSocialLinks.instagram;
          }
          if (formData.organizationSocialLinks?.facebook?.trim()) {
            socialLinks.facebook = formData.organizationSocialLinks.facebook;
          }

          await createOrganization({
            data: {
              name: formData.organizationName,
              phone: formData.organizationPhone?.trim() || undefined,
              contactEmail: formData.organizationEmail?.trim() || undefined,
              website: formData.organizationWebsite?.trim() || undefined,
              address: formData.organizationAddress?.trim() || undefined,
              description:
                formData.organizationDescription?.trim() || undefined,
              socialLinks:
                Object.keys(socialLinks).length > 0 ? socialLinks : undefined,
              favoriteCategoryId: formData.favoriteCategoryId || undefined,
            },
          });
          setSuccess('Organization created successfully!');
        } catch (orgError) {
          console.error('Organization creation error:', orgError);
          setError({
            type: 'organization',
            title: 'Organization Creation Failed',
            message: parseErrorMessage(orgError),
          });
          return; // Stop execution if organization creation fails
        }
      }

      // Success - show final success message and complete onboarding
      setSuccess('Account setup completed successfully!');

      // Small delay to show success message before completing
      setTimeout(() => {
        if (onComplete) {
          onComplete();
        }
      }, 1500);
    } catch (error) {
      console.error('Unexpected error during onboarding:', error);
      setError({
        type: 'general',
        title: 'Setup Failed',
        message:
          'An unexpected error occurred while setting up your account. Please try again.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl">Welcome to Pulse!</CardTitle>
        <CardDescription>
          {hasExistingProfile ? 'Complete your setup' : "Let's get you set up"}
        </CardDescription>
        <Progress value={progress} className="mt-4" />
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Error Alert */}
        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>{error.title}</AlertTitle>
            <AlertDescription>{error.message}</AlertDescription>
          </Alert>
        )}

        {/* Success Alert */}
        {success && (
          <Alert className="border-green-400 text-green-400">
            <CheckCircle className="h-4 w-4" />
            <AlertTitle>Success</AlertTitle>
            <AlertDescription>{success}</AlertDescription>
          </Alert>
        )}

        {/* Step 1: User Profile Setup */}
        {currentStep === 1 && (
          <form onSubmit={handleStep1Submit} className="space-y-6">
            <h2 className="text-xl font-semibold">Set up your profile</h2>

            {/* Avatar Upload */}
            <div className="flex justify-center">
              <div className="relative">
                <div
                  className="w-24 h-24 rounded-full cursor-pointer border-2 border-dashed border-muted-foreground/25 hover:border-primary/50 transition-colors flex items-center justify-center overflow-hidden"
                  onClick={() => {
                    const input = document.createElement('input');
                    input.type = 'file';
                    input.accept = 'image/*';
                    input.onchange = handleImageUpload;
                    input.click();
                  }}
                >
                  {isUploading ? (
                    <div className="flex flex-col items-center">
                      <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin mb-1" />
                      <span className="text-xs text-muted-foreground">
                        Subiendo...
                      </span>
                    </div>
                  ) : formData.avatar ? (
                    <img
                      src={formData.avatar}
                      alt="Profile Avatar"
                      className="w-full h-full object-cover rounded-full"
                    />
                  ) : (
                    <div className="flex flex-col items-center">
                      <Upload className="w-6 h-6 text-muted-foreground mb-1" />
                      <span className="text-xs text-muted-foreground text-center">
                        Toca para agregar foto
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Name Input */}
            <div className="space-y-2">
              <Label htmlFor="displayName">Your Name</Label>
              <Input
                id="displayName"
                value={formData.displayName}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    displayName: e.target.value,
                  }))
                }
                placeholder="Enter your full name"
                required
              />
            </div>

            {/* User Type Selection */}
            <div className="space-y-4">
              <Label>How will you use Pulse?</Label>
              <RadioGroup
                value={formData.userType}
                onValueChange={(value) =>
                  setFormData((prev) => ({
                    ...prev,
                    userType: value as UserType,
                  }))
                }
                className="space-y-4"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="organizer" id="organizer" />
                  <Label htmlFor="organizer" className="cursor-pointer">
                    <div className="font-medium">Organizer</div>
                    <p className="text-sm text-muted-foreground">
                      I want to create and manage activities
                    </p>
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="collaborator" id="collaborator" />
                  <Label htmlFor="collaborator" className="cursor-pointer">
                    <div className="font-medium">Collaborator</div>
                    <p className="text-sm text-muted-foreground">
                      I want to help promote and support activities
                    </p>
                  </Label>
                </div>
              </RadioGroup>
            </div>

            <div className="flex justify-between">
              {onCancel && (
                <Button type="button" variant="outline" onClick={onCancel}>
                  Cancel
                </Button>
              )}
              <Button type="submit" className={onCancel ? '' : 'w-full'}>
                Continue
              </Button>
            </div>
          </form>
        )}

        {/* Step 2A: Organizer Flow */}
        {currentStep === 2 && formData.userType === 'organizer' && (
          <form onSubmit={handleOrganizerSubmit} className="space-y-6">
            <div className="space-y-2">
              <h2 className="text-xl font-semibold">
                Tell us about your organization
              </h2>
              <p className="text-sm text-muted-foreground">
                Provide details about your organization to help people discover
                and connect with your activities.
              </p>
            </div>

            <Separator />

            <div className="space-y-6">
              {/* Basic Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Basic Information</h3>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="orgName">Organization Name *</Label>
                    <Input
                      id="orgName"
                      value={formData.organizationName || ''}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          organizationName: e.target.value,
                        }))
                      }
                      placeholder="e.g., Mountain Adventures Club"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="orgDescription">Description</Label>
                    <Textarea
                      id="orgDescription"
                      value={formData.organizationDescription || ''}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          organizationDescription: e.target.value,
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
                        setFormData((prev) => ({
                          ...prev,
                          favoriteCategoryId: value,
                        }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select a category" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories?.categories?.map((category) => (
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

              {/* Contact Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Contact Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="orgPhone">Phone</Label>
                    <Input
                      id="orgPhone"
                      value={formData.organizationPhone || ''}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          organizationPhone: e.target.value,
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
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          organizationEmail: e.target.value,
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
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        organizationWebsite: e.target.value,
                      }))
                    }
                    placeholder="https://example.com"
                  />
                </div>
              </div>

              <Separator />

              {/* Social Media */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Social Media</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="instagram">Instagram</Label>
                    <Input
                      id="instagram"
                      value={formData.organizationSocialLinks?.instagram || ''}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          organizationSocialLinks: {
                            ...prev.organizationSocialLinks,
                            instagram: e.target.value,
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
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          organizationSocialLinks: {
                            ...prev.organizationSocialLinks,
                            facebook: e.target.value,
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
              <Button
                type="button"
                variant="outline"
                onClick={() => setCurrentStep(hasExistingProfile ? 2 : 1)}
              >
                Back
              </Button>
              <Button type="submit">Continue</Button>
            </div>
          </form>
        )}

        {/* Step 2B: Collaborator Flow */}
        {currentStep === 2 && formData.userType === 'collaborator' && (
          <form onSubmit={handleCollaboratorSubmit} className="space-y-6">
            <h2 className="text-xl font-semibold">
              Find organizations to collaborate with
            </h2>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="searchOrg">Search for organizations</Label>
                <Input
                  id="searchOrg"
                  value={formData.searchQuery || ''}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      searchQuery: e.target.value,
                    }))
                  }
                  placeholder="Search by organization name or activity type..."
                />
                <p className="text-sm text-muted-foreground">
                  This feature is coming soon! You can skip for now and explore
                  organizations later.
                </p>
              </div>
            </div>

            <div className="flex justify-between">
              <Button
                type="button"
                variant="outline"
                onClick={() => setCurrentStep(hasExistingProfile ? 2 : 1)}
              >
                Back
              </Button>
              <div className="space-x-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setFormData((prev) => ({ ...prev, skipSearch: true }));
                    setCurrentStep(3);
                  }}
                >
                  Skip for now
                </Button>
                <Button type="submit">Continue</Button>
              </div>
            </div>
          </form>
        )}

        {/* Step 3: Completion */}
        {currentStep === 3 && (
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <h2 className="text-xl font-semibold">Ready to get started!</h2>
              <p className="text-muted-foreground">
                Your profile has been set up successfully
              </p>
            </div>

            <Separator />

            <div className="space-y-4">
              <div className="flex items-center space-x-4 p-4 rounded-lg bg-muted/50">
                <Avatar className="w-16 h-16">
                  <AvatarImage src={formData.avatar} alt="Profile Avatar" />
                  <AvatarFallback>
                    {formData.displayName
                      .split(' ')
                      .map((n) => n[0])
                      .join('')
                      .toUpperCase() || 'U'}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <p className="font-medium">{formData.displayName}</p>
                    <Badge variant="secondary" className="capitalize">
                      {formData.userType}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {formData.userType === 'organizer'
                      ? 'Ready to create and manage activities'
                      : 'Ready to collaborate and promote activities'}
                  </p>
                </div>
              </div>

              {formData.userType === 'organizer' &&
                formData.organizationName && (
                  <div className="p-4 border rounded-lg space-y-2">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">Organization</Badge>
                      <h4 className="font-medium">
                        {formData.organizationName}
                      </h4>
                    </div>
                    {formData.organizationDescription && (
                      <p className="text-sm text-muted-foreground">
                        {formData.organizationDescription}
                      </p>
                    )}
                    {(formData.organizationSocialLinks?.instagram ||
                      formData.organizationSocialLinks?.facebook) && (
                      <div className="flex gap-2 text-xs text-muted-foreground">
                        {formData.organizationSocialLinks?.instagram && (
                          <span>Instagram</span>
                        )}
                        {formData.organizationSocialLinks?.facebook && (
                          <span>Facebook</span>
                        )}
                      </div>
                    )}
                  </div>
                )}

              {formData.userType === 'collaborator' && (
                <div className="p-4 border rounded-lg bg-muted/30">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="outline">Next Steps</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    You're all set to start collaborating with organizations and
                    promoting activities! Explore the dashboard to discover
                    opportunities.
                  </p>
                </div>
              )}
            </div>

            <Separator />

            <div className="flex justify-between">
              <Button
                type="button"
                variant="outline"
                onClick={() => setCurrentStep(2)}
                disabled={isSubmitting}
              >
                Back
              </Button>
              <Button
                onClick={handleFinalSubmit}
                className="min-w-32"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Setting up...' : 'Complete Setup'}
              </Button>
            </div>
          </div>
        )}
      </CardContent>

      {/* Image Crop Modal */}
      {selectedFile && (
        <ImageCropper
          selectedFile={selectedFile}
          dialogOpen={dialogOpen}
          setDialogOpen={setDialogOpen}
          setSelectedFile={setSelectedFile}
          onCrop={handleImageCrop}
          aspect={1} // Square aspect ratio for avatars
        />
      )}
    </Card>
  );
}
