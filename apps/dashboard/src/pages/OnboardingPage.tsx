import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { Progress } from '../components/ui/progress';
import { RadioGroup, RadioGroupItem } from '../components/ui/radio-group';
import { Label } from '../components/ui/label';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { useAuth } from '../contexts/AuthContext';
import {
  useProfileControllerCreate,
  useCategoryControllerFindAllCategories,
} from '@pulse/api-client/react';

type UserType = 'organizer' | 'ambassador' | 'customer';

interface OnboardingFormData {
  userType: UserType;
  displayName: string;
  bio?: string;
  organization?: string;
}

export function OnboardingPage() {
  const navigate = useNavigate();
  const { user: _user } = useAuth(); // Will be used later for API calls
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<OnboardingFormData>({
    userType: 'customer',
    displayName: '',
  });

  const totalSteps = 3;
  const progress = (currentStep / totalSteps) * 100;

  const handleUserTypeSelect = (value: UserType) => {
    setFormData((prev) => ({ ...prev, userType: value }));
    setCurrentStep(2);
  };

  const handleProfileInfoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentStep(3);
  };

  const { mutateAsync: updateProfile } = useProfileControllerCreate();
  const { data: categories } = useCategoryControllerFindAllCategories();
  console.log('🚀 ~ OnboardingPage ~ categories:', categories);

  const handleFinalSubmit = async () => {
    try {
      await updateProfile({
        data: {
          name: formData.displayName,
          type: formData.userType,
        },
      });
      navigate({ to: '/' });
    } catch (error) {
      console.error('Error saving onboarding data:', error);
      // TODO: Add error toast notification
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <Card className="w-full max-w-lg p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-center mb-2">
            Welcome to Pulse!
          </h1>
          <p className="text-muted-foreground text-center">
            Let's get you set up
          </p>
          <Progress value={progress} className="mt-4" />
        </div>

        {currentStep === 1 && (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold">How will you use Pulse?</h2>
            <RadioGroup
              defaultValue={formData.userType}
              onValueChange={(value) => handleUserTypeSelect(value as UserType)}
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
                <RadioGroupItem value="ambassador" id="ambassador" />
                <Label htmlFor="ambassador" className="cursor-pointer">
                  <div className="font-medium">Ambassador</div>
                  <p className="text-sm text-muted-foreground">
                    I want to promote and share activities
                  </p>
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="customer" id="customer" />
                <Label htmlFor="customer" className="cursor-pointer">
                  <div className="font-medium">Customer</div>
                  <p className="text-sm text-muted-foreground">
                    I want to discover and join activities
                  </p>
                </Label>
              </div>
            </RadioGroup>
          </div>
        )}

        {currentStep === 2 && (
          <form onSubmit={handleProfileInfoSubmit} className="space-y-6">
            <h2 className="text-xl font-semibold">Complete your profile</h2>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="displayName">Display Name</Label>
                <Input
                  id="displayName"
                  value={formData.displayName}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      displayName: e.target.value,
                    }))
                  }
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="bio">Bio</Label>
                <Textarea
                  id="bio"
                  value={formData.bio || ''}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, bio: e.target.value }))
                  }
                  placeholder="Tell us a bit about yourself..."
                />
              </div>

              {formData.userType === 'organizer' && (
                <div className="space-y-2">
                  <Label htmlFor="organization">Organization Name</Label>
                  <Input
                    id="organization"
                    value={formData.organization || ''}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        organization: e.target.value,
                      }))
                    }
                    required
                  />
                </div>
              )}
            </div>

            <div className="flex justify-between">
              <Button
                type="button"
                variant="outline"
                onClick={() => setCurrentStep(1)}
              >
                Back
              </Button>
              <Button type="submit">Continue</Button>
            </div>
          </form>
        )}

        {currentStep === 3 && (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold">Almost there!</h2>
            <div className="space-y-4">
              <p className="text-muted-foreground">
                We've set up your account with the following details:
              </p>
              <div className="space-y-2">
                <p>
                  <strong>User Type:</strong> {formData.userType}
                </p>
                <p>
                  <strong>Display Name:</strong> {formData.displayName}
                </p>
                {formData.bio && (
                  <p>
                    <strong>Bio:</strong> {formData.bio}
                  </p>
                )}
                {formData.organization && (
                  <p>
                    <strong>Organization:</strong> {formData.organization}
                  </p>
                )}
              </div>
            </div>

            <div className="flex justify-between">
              <Button
                type="button"
                variant="outline"
                onClick={() => setCurrentStep(2)}
              >
                Back
              </Button>
              <Button onClick={handleFinalSubmit}>Complete Setup</Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
