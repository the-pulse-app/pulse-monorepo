import { Injectable } from '@nestjs/common';
import { User } from '../entities/user.entity';
import { UserType } from '@prisma/client';

@Injectable()
export class UserDomainService {
    validateUserCreation(existingUser: User | null): {
        canCreate: boolean;
        reason?: string;
    } {
        if (existingUser) {
            return {
                canCreate: false,
                reason: 'User already exists with this auth ID',
            };
        }
        return { canCreate: true };
    }

    validateUserUpdate(user: User | null): {
        canUpdate: boolean;
        reason?: string;
    } {
        if (!user) {
            return { canUpdate: false, reason: 'User not found' };
        }
        return { canUpdate: true };
    }

    validateUserDeletion(user: User | null): {
        canDelete: boolean;
        reason?: string;
    } {
        if (!user) {
            return { canDelete: false, reason: 'User not found' };
        }
        return { canDelete: true };
    }

    canAccessResource(user: User, requiredRoles: UserType[]): boolean {
        return requiredRoles.includes(user.getUserType());
    }

    isAdmin(user: User): boolean {
        return user.getUserType() === 'admin';
    }

    isOrganizer(user: User): boolean {
        return user.getUserType() === 'organizer';
    }

    isCustomer(user: User): boolean {
        return user.getUserType() === 'customer';
    }
}
