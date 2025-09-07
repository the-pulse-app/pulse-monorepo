import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { User } from '../../domain/entities/user.entity';
import { UserDomainService } from '../../domain/services/user.domain-service';
import { UserRepositoryInterface } from '../../domain/interfaces/user.repository-interface';
import { UserType } from '@prisma/client';

export interface CreateUserRequest {
    authId: string;
    userType?: UserType;
}

export interface CreateUserResponse {
    message: string;
    user: User;
}

@Injectable()
export class CreateUserUseCase {
    constructor(
        private readonly userDomainService: UserDomainService,
        private readonly userRepository: UserRepositoryInterface,
    ) { }

    async execute(request: CreateUserRequest): Promise<CreateUserResponse> {
        const { authId, userType = 'customer' } = request;

        // Check if user exists
        const existingUser = await this.userRepository.findByAuthId(authId);

        // Validate user creation using domain service
        const { canCreate, reason } =
            this.userDomainService.validateUserCreation(existingUser);
        if (!canCreate) {
            throw new HttpException(
                reason || 'User cannot be created',
                HttpStatus.BAD_REQUEST,
            );
        }

        // Create user entity
        const user = User.create(authId, userType);

        // Save user
        const savedUser = await this.userRepository.save(user);

        return {
            message: 'User created successfully',
            user: savedUser,
        };
    }
}
