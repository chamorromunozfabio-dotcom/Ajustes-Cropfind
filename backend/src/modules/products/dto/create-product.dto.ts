import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

const trimString = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export const AVAILABILITY_VALUES = [
  'Disponible',
  'Bajo Pedido',
  'Temporada',
  'Agotado',
  'Próximamente',
] as const;

export class CreateProductDto {
  @Transform(trimString)
  @IsString({ message: 'El nombre del producto es obligatorio.' })
  @IsNotEmpty({ message: 'El nombre del producto no puede estar vacío.' })
  @MinLength(2, { message: 'El nombre debe tener al menos 2 caracteres.' })
  @MaxLength(120, { message: 'El nombre no puede superar 120 caracteres.' })
  name!: string;

  @Transform(trimString)
  @IsString({ message: 'La categoría es obligatoria.' })
  @IsNotEmpty({ message: 'La categoría no puede estar vacía.' })
  @MaxLength(60, { message: 'La categoría no puede superar 60 caracteres.' })
  category!: string;

  @Type(() => Number)
  @IsInt({ message: 'El precio debe ser un número entero en COP.' })
  @Min(1, { message: 'El precio debe ser mayor a 0.' })
  price!: number;

  @Transform(trimString)
  @IsString({ message: 'La unidad de medida es obligatoria.' })
  @IsNotEmpty({ message: 'La unidad de medida no puede estar vacía.' })
  @MaxLength(30, { message: 'La unidad no puede superar 30 caracteres.' })
  unit!: string;

  @Type(() => Number)
  @IsInt({ message: 'La cantidad disponible debe ser un número entero.' })
  @Min(0, { message: 'La cantidad disponible no puede ser negativa.' })
  availableQty!: number;

  @IsOptional()
  @IsIn(AVAILABILITY_VALUES, { message: 'Disponibilidad no válida.' })
  availability?: (typeof AVAILABILITY_VALUES)[number];

  @IsOptional()
  @Transform(trimString)
  @IsString()
  @MaxLength(500)
  description?: string;

  @IsOptional()
  @Transform(trimString)
  @IsString()
  @MaxLength(1000)
  cover?: string;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(10)
  @IsString({ each: true })
  photos?: string[];

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(10)
  @IsString({ each: true })
  tags?: string[];

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(10)
  @IsString({ each: true })
  certifications?: string[];

  @IsOptional()
  @IsBoolean()
  featured?: boolean;
}
