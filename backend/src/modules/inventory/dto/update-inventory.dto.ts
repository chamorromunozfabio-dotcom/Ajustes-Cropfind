import { Type } from 'class-transformer';
import { IsBoolean, IsInt, IsOptional, Min } from 'class-validator';

export class UpdateInventoryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'El umbral debe ser un número entero.' })
  @Min(1, { message: 'El umbral de alerta debe ser al menos 1.' })
  threshold?: number;

  @IsOptional()
  @IsBoolean({ message: 'autoOutOfStock debe ser booleano.' })
  autoOutOfStock?: boolean;
}
