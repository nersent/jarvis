import { IsNotEmpty, IsOptional, IsString } from "class-validator";

export class ContextMarkAsDoneDto {
  @IsString()
  @IsOptional()
  message: string;
}

export class ContextMessageDto {
  @IsString()
  @IsOptional()
  text: string;
}
