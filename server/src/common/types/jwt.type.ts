export interface JWT_Access_Token_Payload {
  sub: string;
  roles: string[];
  jti: string;
}

export interface JWT_Refresh_Token_Payload {
  sub: string;
  jti: string;
}
