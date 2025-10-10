export type UserType = 'organizer' | 'collaborator';

export interface OnboardingFormData {
  userType: UserType;
  displayName: string;
  avatar: string;
  organizationName?: string;
  organizationAvatar?: string;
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
  searchQuery?: string;
  skipSearch?: boolean;
}
