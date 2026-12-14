import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  ValidateNested,
} from 'class-validator';

const trimString = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class VerificationDocItemDto {
  @Transform(trimString)
  @IsString({ message: 'El nombre del documento es obligatorio.' })
  @IsNotEmpty({ message: 'El nombre del documento no puede estar vacío.' })
  @MaxLength(80)
  name!: string;

  @Transform(trimString)
  @IsString({ message: 'El tipo de documento es obligatorio.' })
  @IsNotEmpty({ message: 'El tipo de documento no puede estar vacío.' })
  @MaxLength(40)
  type!: string;

  @Transform(trimString)
  @IsString({ message: 'El nombre o referencia del archivo es obligatorio.' })
  @IsNotEmpty({ message: 'El archivo del documento no puede estar vacío.' })
  @MaxLength(200)
  fileName!: string;

  @IsOptional()
  @Transform(trimString)
  @IsString()
  @MaxLength(500)
  url?: string;
}

export class SubmitVerificationDto {
  @IsArray({ message: 'Debes enviar una lista de documentos.' })
  @ArrayMinSize(1, { message: 'Debes adjuntar al menos un documento.' })
  @ArrayMaxSize(10, { message: 'No puedes adjuntar más de 10 documentos.' })
  @ValidateNested({ each: true })
  @Type(() => VerificationDocItemDto)
  docs!: VerificationDocItemDto[];
}
