import {
  Controller,
  Post,
  Body,
  UseInterceptors,
  UploadedFiles,
  UseGuards,
  Req,
  Get,
  Param,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { EvidenciasService } from './evidencias.service';
import { CreateEvidenciaDto } from './dto/create-evidencia.dto';
import { JwtAuthGuard } from '../../auth/jwt-auth.guard';

@Controller('evidencias')
@UseGuards(JwtAuthGuard)
export class EvidenciasController {
  constructor(private readonly evidenciasService: EvidenciasService) {}

  @Post()
  @UseInterceptors(FilesInterceptor('fotos'))
  create(
    @Body() createEvidenciaDto: CreateEvidenciaDto,
    @UploadedFiles() files: Express.Multer.File[],
    @Req() req,
  ) {
    return this.evidenciasService.create(createEvidenciaDto, files, req.user);
  }

  @Get('actividad/:actividadId')
  findByActividad(@Param('actividadId') actividadId: string) {
    return this.evidenciasService.findByActividad(+actividadId);
  }
}