import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
  ValidateIf,
} from 'class-validator';

const trimString = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

const normalizeEmail = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim().toLowerCase() : value;

export class RegisterDto {
  @IsIn(['empresa', 'persona'], {
    message: 'El tipo de cuenta debe ser empresa o persona.',
  })
  tipo: 'empresa' | 'persona' = 'empresa';

  @Transform(trimString)
  @IsString({ message: 'El nombre o razón social es obligatorio.' })
  @IsNotEmpty({ message: 'El nombre o razón social no puede estar vacío.' })
  @MinLength(2, { message: 'El nombre debe tener al menos 2 caracteres.' })
  @MaxLength(60, { message: 'El nombre no puede superar 60 caracteres.' })
  empresa!: string;

  @ValidateIf((dto: RegisterDto) => dto.tipo === 'empresa')
  @Transform(trimString)
  @IsString({ message: 'El NIT es obligatorio para empresas.' })
  @IsNotEmpty({ message: 'El NIT de la empresa no puede estar vacío.' })
  @MaxLength(20, { message: 'El NIT no puede superar 20 caracteres.' })
  nit?: string;

  @Transform(trimString)
  @IsString({ message: 'El sector es obligatorio.' })
  @IsNotEmpty({ message: 'Debes seleccionar un sector agropecuario.' })
  @MaxLength(40, { message: 'El sector no puede superar 40 caracteres.' })
  sector!: string;

  @Transform(trimString)
  @IsString({ message: 'La ubicación es obligatoria.' })
  @IsNotEmpty({ message: 'La ubicación no puede estar vacía.' })
  @MaxLength(60, { message: 'La ubicación no puede superar 60 caracteres.' })
  location!: string;

  @Transform(normalizeEmail)
  @IsEmail({}, { message: 'Ingresa un correo electrónico válido.' })
  @IsNotEmpty({ message: 'El correo electrónico es obligatorio.' })
  @MaxLength(80, { message: 'El correo no puede superar 80 caracteres.' })
  email!: string;

  @Transform(trimString)
  @IsString({ message: 'El teléfono / WhatsApp es obligatorio.' })
  @IsNotEmpty({ message: 'El teléfono / WhatsApp no puede estar vacío.' })
  @MaxLength(20, { message: 'El teléfono no puede superar 20 caracteres.' })
  phone!: string;

  @IsOptional()
  @Transform(trimString)
  @IsString()
  @MaxLength(20)
  employees?: string;

  @IsOptional()
  @Transform(trimString)
  @IsString()
  @MaxLength(250)
  description?: string;

  @IsString({ message: 'La contraseña es obligatoria.' })
  @IsNotEmpty({ message: 'La contraseña no puede estar vacía.' })
  @MinLength(4, { message: 'La contraseña debe tener al menos 4 caracteres.' })
  @MaxLength(72, { message: 'La contraseña no puede superar 72 caracteres.' })
  password!: string;
}
