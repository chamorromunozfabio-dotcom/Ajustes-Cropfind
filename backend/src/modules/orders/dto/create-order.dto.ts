import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';

const trimString = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class OrderItemInputDto {
  @Type(() => Number)
  @IsInt({ message: 'productId debe ser un entero válido.' })
  @Min(1)
  productId!: number;

  @Type(() => Number)
  @IsInt({ message: 'La cantidad debe ser un entero.' })
  @Min(1, { message: 'La cantidad mínima por producto es 1.' })
  qty!: number;
}

export class CreateOrderDto {
  @IsArray({ message: 'Debes enviar una lista de productos.' })
  @ArrayMinSize(1, { message: 'El pedido debe incluir al menos un producto.' })
  @ArrayMaxSize(50, { message: 'Máximo 50 líneas por pedido.' })
  @ValidateNested({ each: true })
  @Type(() => OrderItemInputDto)
  items!: OrderItemInputDto[];

  @IsOptional()
  @Transform(trimString)
  @IsString()
  @MaxLength(300)
  notes?: string;
}
