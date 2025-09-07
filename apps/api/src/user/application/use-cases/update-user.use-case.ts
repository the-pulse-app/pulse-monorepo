import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { User } from '../../domain/entities/user.entity';
import { UserDomainService } from '../../domain/services/user.domain-service';
import { UserRepositoryInterface } from '../../domain/interfaces/user.repository-interface';
import { UserType } from '@prisma/client';

export interface UpdateUserRequest {
    userType?: UserType;
    auth?: string | null;
    sessionManagement?: string | null;
    permissions?: string | null;
}

export interface UpdateUserResponse {
    message: string;
    user: User;
}

@Injectable()
export class UpdateUserUseCase {
    constructor(
        private readonly userDomainService: UserDomainService,
        private readonly userRepository: UserRepositoryInterface,
    ) { }

    async execute(
        id: string,
        updateRequest: UpdateUserRequest,
    ): Promise<UpdateUserResponse> {
        // Find existing user
        const existingUser = await this.userRepository.findById(id);

        // Validate user update using domain service
        const { canUpdate, reason } =
            this.userDomainService.validateUserUpdate(existingUser);
        if (!canUpdate) {
            throw new HttpException(
                reason || 'User cannot be updated',
                HttpStatus.BAD_REQUEST,
            );
        }

        // Update user entity
        let updatedUser = existingUser!;

        if (updateRequest.userType !== undefined) {
            updatedUser = updatedUser.updateUserType(updateRequest.userType);
        }

        if (updateRequest.auth !== undefined) {
            updatedUser = updatedUser.updateAuth(updateRequest.auth);
        }

        // Save updated user
        const savedUser = await this.userRepository.update(updatedUser);

        return {
            message: 'User updated successfully',
            user: savedUser,
        };
    }
}
