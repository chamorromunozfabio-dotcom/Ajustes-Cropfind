import { Transform } from 'class-transformer';
import {
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

const trimString = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class UpdateProfileDto {
  @IsOptional()
  @Transform(trimString)
  @IsString({ message: 'El nombre o razón social debe ser texto.' })
  @IsNotEmpty({ message: 'El nombre o razón social no puede quedar vacío.' })
  @MinLength(2, { message: 'El nombre debe tener al menos 2 caracteres.' })
  @MaxLength(60, { message: 'El nombre no puede superar 60 caracteres.' })
  empresa?: string;

  @IsOptional()
  @Transform(trimString)
  @IsString()
  @IsNotEmpty({ message: 'El sector no puede quedar vacío.' })
  @MaxLength(40)
  sector?: string;

  @IsOptional()
  @Transform(trimString)
  @IsString()
  @IsNotEmpty({ message: 'La ubicación no puede quedar vacía.' })
  @MaxLength(60)
  location?: string;

  @IsOptional()
  @Transform(trimString)
  @IsString()
  @MaxLength(20)
  nit?: string;

  @IsOptional()
  @Transform(trimString)
  @IsString()
  @IsNotEmpty({ message: 'El teléfono no puede quedar vacío.' })
  @MaxLength(20)
  phone?: string;

  @IsOptional()
  @Transform(trimString)
  @IsString()
  @MaxLength(20)
  employees?: string;

  @IsOptional()
  @Transform(trimString)
  @IsString()
  @MaxLength(80)
  capacity?: string;

  @IsOptional()
  @Transform(trimString)
  @IsString()
  @MaxLength(300)
  description?: string;
}
