export interface LoginRequest {
  usernameOrEmail: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
}

export interface UserDto {
  userId: number;
  roleId: number;
  roleName: string;
  username: string;
  email: string;
  accountType: string;
  status: string;
  createdAt: string | null;
}

export interface LoginResponseData {
  token: string;
  expiresAt: string;
  user: UserDto;
}
