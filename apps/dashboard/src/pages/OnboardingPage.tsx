import { useState, useEffect } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Button } from '../components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../components/ui/card';
import { Progress } from '../components/ui/progress';
import { RadioGroup, RadioGroupItem } from '../components/ui/radio-group';
import { Label } from '../components/ui/label';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import { Avatar, AvatarFallback, AvatarImage } from '../components/ui/avatar';
import { Separator } from '../components/ui/separator';
import { Badge } from '../components/ui/badge';
import { useAuth } from '../contexts/AuthContext';
import {
  useProfileAdminControllerCreateOrganizer,
  useCategoryControllerFindAllCategories,
  useOrganizationControllerCreate,
  useProfileControllerGetMyProfile,
} from '@pulse/api-client/react';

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

// Helper function to generate Unsplash avatar URLs
const getRandomAvatarUrl = () => {
  const avatarIds = [
    'photo-1472099645785-5658abf4ff4e', // man
    'photo-1494790108755-2616c4e0b8b8', // woman
    'photo-1507003211169-0a1dd7228f2d', // man
    'photo-1438761681033-6461ffad8d80', // woman
    'photo-1500648767791-00dcc994a43e', // man
    'photo-1544005313-94ddf0286df2', // woman
  ];
  const randomId = avatarIds[Math.floor(Math.random() * avatarIds.length)];
  return `https://images.unsplash.com/${randomId}?w=150&h=150&fit=crop&crop=face`;
};

export function OnboardingPage() {
  const navigate = useNavigate();
  const { user: _user } = useAuth();
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasExistingProfile, setHasExistingProfile] = useState(false);
  const [formData, setFormData] = useState<OnboardingFormData>({
    userType: 'organizer',
    displayName: 'Santiago Diaz',
    avatar: getRandomAvatarUrl(),
    organizationName: 'Adventure Seekers Co.',
    organizationPhone: '+1 (555) 123-4567',
    organizationEmail: 'hello@adventureseekers.co',
    organizationWebsite: 'https://adventureseekers.co',
    organizationAddress: '123 Mountain View Ave, Boulder, CO 80301',
    organizationDescription:
      'We organize outdoor adventures and mountain activities for all skill levels. From beginner-friendly hikes to advanced rock climbing expeditions, we help people connect with nature and push their limits safely.',
    organizationSocialLinks: {
      instagram: 'https://instagram.com/adventureseekers',
      facebook: 'https://facebook.com/adventureseekers',
    },
    favoriteCategoryId: '', // Will be set when categories load
    searchQuery: 'Adventure Seekers',
    skipSearch: false,
  });

  const { mutateAsync: createProfile } =
    useProfileAdminControllerCreateOrganizer();
  const { mutateAsync: createOrganization } = useOrganizationControllerCreate();
  const { data: categories } = useCategoryControllerFindAllCategories();
  const { data: existingProfile, isLoading: profileLoading } =
    useProfileControllerGetMyProfile();

  // Calculate total steps and progress based on whether user has existing profile
  const totalSteps = hasExistingProfile ? 2 : 3;
  const adjustedCurrentStep = hasExistingProfile
    ? currentStep - 1
    : currentStep;
  const progress = (adjustedCurrentStep / totalSteps) * 100;

  // Check for existing profile and populate form data
  useEffect(() => {
    if (!profileLoading && existingProfile) {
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
  }, [profileLoading, existingProfile]);

  // Auto-select first category when categories load
  useEffect(() => {
    if (categories?.categories?.length && !formData.favoriteCategoryId) {
      setFormData((prev) => ({
        ...prev,
        favoriteCategoryId: categories.categories[0].id,
      }));
    }
  }, [categories, formData.favoriteCategoryId]);

  // Step 1: Handle user type selection and name input
  const handleStep1Submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.displayName.trim()) return;
    setCurrentStep(2);
  };

  // Step 2A: Handle organizer form submission
  const handleOrganizerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.organizationName?.trim()) return;
    setCurrentStep(3);
  };

  // Step 2B: Handle collaborator form submission
  const handleCollaboratorSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentStep(3);
  };

  // Step 3: Final submission
  const handleFinalSubmit = async () => {
    setIsSubmitting(true);

    try {
      // Step 1: Create the profile first (only if user doesn't have one)
      if (!hasExistingProfile) {
        console.log('Creating profile...');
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
      } else {
        console.log('Skipping profile creation - user already has a profile');
      }

      // Step 2: If organizer, create organization
      if (formData.userType === 'organizer' && formData.organizationName) {
        console.log('Creating organization...');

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
            description: formData.organizationDescription?.trim() || undefined,
            socialLinks:
              Object.keys(socialLinks).length > 0 ? socialLinks : undefined,
            favoriteCategoryId: formData.favoriteCategoryId || undefined,
          },
        });

        console.log('Organization created successfully!');
      }

      // Note: JWT refresh will happen automatically on next API call
      console.log('Profile and organization setup completed!');

      console.log('Onboarding completed successfully!');
      navigate({ to: '/' });
    } catch (error) {
      console.error('Error during onboarding:', error);
      // TODO: Add proper error handling with toast notifications
      alert('There was an error setting up your account. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Show loading state while checking for existing profile
  if (profileLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <Card className="w-full max-w-2xl">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Welcome to Pulse!</CardTitle>
            <CardDescription>
              Setting up your onboarding experience...
            </CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">Welcome to Pulse!</CardTitle>
          <CardDescription>
            {hasExistingProfile
              ? 'Complete your setup'
              : "Let's get you set up"}
          </CardDescription>
          <Progress value={progress} className="mt-4" />
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Step 1: User Profile Setup */}
          {currentStep === 1 && (
            <form onSubmit={handleStep1Submit} className="space-y-6">
              <h2 className="text-xl font-semibold">Set up your profile</h2>

              {/* Avatar Display */}
              <div className="flex justify-center">
                <div className="relative">
                  <Avatar className="w-24 h-24 ring-2 ring-border">
                    <AvatarImage src={formData.avatar} alt="Profile Avatar" />
                    <AvatarFallback>
                      {formData.displayName
                        .split(' ')
                        .map((n) => n[0])
                        .join('')
                        .toUpperCase() || 'U'}
                    </AvatarFallback>
                  </Avatar>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 text-xs"
                    onClick={() =>
                      setFormData((prev) => ({
                        ...prev,
                        avatar: getRandomAvatarUrl(),
                      }))
                    }
                  >
                    Change
                  </Button>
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

              <Button type="submit" className="w-full">
                Continue
              </Button>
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
                  Provide details about your organization to help people
                  discover and connect with your activities.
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
                        value={
                          formData.organizationSocialLinks?.instagram || ''
                        }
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
                    This feature is coming soon! You can skip for now and
                    explore organizations later.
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
                      You're all set to start collaborating with organizations
                      and promoting activities! Explore the dashboard to
                      discover opportunities.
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
      </Card>
    </div>
  );
}
