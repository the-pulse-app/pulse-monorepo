import { User } from '../../domain/entities/user.entity';
import { UserResponseDto } from '../dtos/user-response.dto';

export class UserSerializer {
  static toResponseDto(user: User): UserResponseDto {
    return {
      id: user.getId().getValue(),
      userType: user.getUserType(),
      auth: user.getAuth(),
      sessionManagement: user.getSessionManagement(),
      permissions: user.getPermissions(),
      googleId: user.getGoogleId(),
      appleId: user.getAppleId(),
      createdAt: user.getCreatedAt(),
      updatedAt: user.getUpdatedAt(),
    };
  }
}
