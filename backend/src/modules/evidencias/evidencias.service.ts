import { Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Evidencia } from './entities/evidencia.entity';
import { CreateEvidenciaDto } from './dto/create-evidencia.dto';
import { Actividad } from '../actividades/entities/actividade.entity';
import { Usuario } from '../usuarios/entities/usuario.entity';

@Injectable()
export class EvidenciasService {
  constructor(
    @InjectRepository(Evidencia)
    private readonly evidenciaRepository: Repository<Evidencia>,
    @InjectRepository(Actividad)
    private readonly actividadRepository: Repository<Actividad>,
  ) {}

  async create(
    createEvidenciaDto: CreateEvidenciaDto,
    files: Express.Multer.File[],
    user: Usuario,
  ) {
    const actividad = await this.actividadRepository.findOne({
      where: { id: createEvidenciaDto.actividadId },
      relations: ['usuario'],
    });

    if (!actividad) {
      throw new NotFoundException('Actividad no encontrada');
    }

    // ✅ CORRECCIÓN: Verificar que la actividad tenga un usuario asignado
    if (!actividad.usuario) {
        throw new UnauthorizedException('Esta actividad no tiene un usuario asignado.');
    }

    if (actividad.usuario.id !== user.id) {
      throw new UnauthorizedException(
        'No tienes permiso para subir evidencia para esta actividad',
      );
    }

    const fotos = files.map((file) => file.filename);

    const evidencia = this.evidenciaRepository.create({
      ...createEvidenciaDto,
      fotos,
      actividad,
      usuario: user,
    });

    actividad.estado = 'completado';
    await this.actividadRepository.save(actividad);

    return this.evidenciaRepository.save(evidencia);
  }

  async findByActividad(actividadId: number) {
    return this.evidenciaRepository.find({
      where: { actividad: { id: actividadId } },
      relations: ['usuario'],
    });
  }
}