import { UserType } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';

export class UserId {
  constructor(private readonly value: string) {
    if (!value || value.trim().length === 0) {
      throw new Error('UserId cannot be empty');
    }
  }

  getValue(): string {
    return this.value;
  }

  static create(): UserId {
    return new UserId(uuidv4());
  }

  static fromString(value: string): UserId {
    return new UserId(value);
  }

  equals(other: UserId): boolean {
    return this.value === other.value;
  }
}

export class User {
  constructor(
    private readonly id: UserId,
    private readonly userType: UserType,
    private readonly auth?: string | null,
    private readonly sessionManagement?: string | null,
    private readonly permissions?: string | null,
    private readonly googleId?: string | null,
    private readonly appleId?: string | null,
    private readonly createdAt: Date = new Date(),
    private readonly updatedAt: Date = new Date(),
  ) {}

  getId(): UserId {
    return this.id;
  }

  getUserType(): UserType {
    return this.userType;
  }

  getAuth(): string | null {
    return this.auth ?? null;
  }

  getSessionManagement(): string | null {
    return this.sessionManagement ?? null;
  }

  getPermissions(): string | null {
    return this.permissions ?? null;
  }

  getGoogleId(): string | null {
    return this.googleId ?? null;
  }

  getAppleId(): string | null {
    return this.appleId ?? null;
  }

  getCreatedAt(): Date {
    return this.createdAt;
  }

  getUpdatedAt(): Date {
    return this.updatedAt;
  }

  updateUserType(userType: UserType): User {
    return new User(
      this.id,
      userType,
      this.auth,
      this.sessionManagement,
      this.permissions,
      this.googleId,
      this.appleId,
      this.createdAt,
      new Date(),
    );
  }

  updateAuth(auth: string | null): User {
    return new User(
      this.id,
      this.userType,
      auth,
      this.sessionManagement,
      this.permissions,
      this.googleId,
      this.appleId,
      this.createdAt,
      new Date(),
    );
  }

  static create(
    authId: string,
    userType: UserType = 'customer',
    auth?: string | null,
    sessionManagement?: string | null,
    permissions?: string | null,
    googleId?: string | null,
    appleId?: string | null,
  ): User {
    const now = new Date();
    return new User(
      UserId.fromString(authId), // Use authId as the primary key
      userType,
      auth,
      sessionManagement,
      permissions,
      googleId,
      appleId,
      now,
      now,
    );
  }
}
