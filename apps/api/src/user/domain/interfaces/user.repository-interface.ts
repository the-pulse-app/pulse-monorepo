import { User } from '../entities/user.entity';
import { UserType } from '@prisma/client';

export abstract class UserRepositoryInterface {
  abstract save(user: User): Promise<User>;
  abstract findById(id: string): Promise<User | null>;
  abstract findByAuthId(authId: string): Promise<User | null>;
  abstract findAll(): Promise<User[]>;
  abstract findByUserType(userType: UserType): Promise<User[]>;
  abstract delete(id: string): Promise<void>;
  abstract update(user: User): Promise<User>;
}
