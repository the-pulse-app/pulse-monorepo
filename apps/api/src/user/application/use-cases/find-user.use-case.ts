import { Injectable, NotFoundException } from '@nestjs/common';
import { User } from '../../domain/entities/user.entity';
import { UserRepositoryInterface } from '../../domain/interfaces/user.repository-interface';
import { UserType } from '@prisma/client';

export interface FindUserByIdResponse {
    user: User | null;
}

export interface FindUserByAuthIdResponse {
    user: User | null;
}

export interface FindAllUsersResponse {
    users: User[];
}

@Injectable()
export class FindUserUseCase {
    constructor(private readonly userRepository: UserRepositoryInterface) { }

    async findById(id: string): Promise<FindUserByIdResponse> {
        const user = await this.userRepository.findById(id);
        return { user };
    }

    async findByAuthId(authId: string): Promise<FindUserByAuthIdResponse> {
        const user = await this.userRepository.findByAuthId(authId);
        return { user };
    }

    async findByAuthIdOrThrow(authId: string): Promise<User> {
        const user = await this.userRepository.findByAuthId(authId);
        if (!user) {
            throw new NotFoundException('User not found');
        }
        return user;
    }

    async findAll(): Promise<FindAllUsersResponse> {
        const users = await this.userRepository.findAll();
        return { users };
    }

    async findByUserType(userType: UserType): Promise<FindAllUsersResponse> {
        const users = await this.userRepository.findByUserType(userType);
        return { users };
    }
}
