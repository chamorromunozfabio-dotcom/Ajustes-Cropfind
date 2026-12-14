import { Transform, Type } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  ValidateIf,
} from 'class-validator';

const trimString = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class CreateMovementDto {
  @IsIn(['IN', 'OUT', 'ADJUST'], {
    message: 'El tipo de movimiento debe ser IN, OUT o ADJUST.',
  })
  type!: 'IN' | 'OUT' | 'ADJUST';

  @ValidateIf((dto: CreateMovementDto) => dto.type !== 'ADJUST')
  @Type(() => Number)
  @IsInt({ message: 'La cantidad debe ser un número entero.' })
  @Min(1, { message: 'La cantidad debe ser al menos 1.' })
  @ValidateIf((dto: CreateMovementDto) => dto.type === 'ADJUST')
  @Type(() => Number)
  @IsInt({ message: 'El stock ajustado debe ser un número entero.' })
  @Min(0, { message: 'El stock ajustado no puede ser negativo.' })
  quantity!: number;

  @IsOptional()
  @Transform(trimString)
  @IsString()
  @MaxLength(200)
  note?: string;
}
