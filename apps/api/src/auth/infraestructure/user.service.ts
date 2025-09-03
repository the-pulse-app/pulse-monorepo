import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { User, UserType } from '@prisma/client';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/library';

@Injectable()
export class UserService {
  constructor(private prisma: PrismaService) {}

  /**
   * @param authId ID de autenticación de Supabase (el ID del usuario en Supabase).
   * @param email Correo electrónico del usuario.
   * @param userType Tipo de usuario (por defecto 'customer').
   * @returns El objeto de usuario creado.
   */
  async createUserWithProfile(
    authId: string,
    email: string,
    userType: UserType = 'customer',
  ): Promise<User> {
    try {
      const newUser = await this.prisma.user.create({
        data: {
          id: authId,
          userType: userType,
        },
      });

      await this.prisma.userProfile.create({
        data: {
          userId: newUser.id,
          // email: email,
        },
      });

      return newUser;
    } catch (error) {
      if (
        error instanceof PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new BadRequestException('User with this email already exists.');
      }
      throw error;
    }
  }

  async findUserByAuthId(authId: string): Promise<User | null> {
    return this.prisma.user.findUnique({
      where: {
        id: authId,
      },
      include: {
        profile: true,
      },
    });
  }

  // async findUserByEmail(email: string): Promise<UserProfile | null> {
  //   return this.prisma.userProfile.findUnique({
  //     where: {
  //       email: email,
  //     },
  //   });
  // }
}
