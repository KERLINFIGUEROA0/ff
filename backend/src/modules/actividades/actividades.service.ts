// src/modules/actividades/actividades.service.ts
import { Injectable,NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, ILike, In } from 'typeorm';
import { Actividad } from './entities/actividade.entity';
import { CreateActividadDto } from './dto/create-actividade.dto';
import { UpdateActividadDto } from './dto/update-actividade.dto';
import { SearchActividadDto } from './dto/search-actividad.dto';
import { AsignarActividadDto } from './dto/asignar-actividad.dto';
import { Usuario } from '../usuarios/entities/usuario.entity'; // <-- Importar Usuario
import { Cultivo } from '../cultivos/entities/cultivo.entity';
import { NotificationsGateway } from '../../notifications/notifications.gateway';

@Injectable()
export class ActividadesService {
  constructor(
    @InjectRepository(Actividad)
    private readonly actividadRepository: Repository<Actividad>,
    @InjectRepository(Usuario)
    private readonly usuarioRepository: Repository<Usuario>,
    @InjectRepository(Cultivo)
    private readonly cultivoRepository: Repository<Cultivo>,
    private readonly notificationsGateway: NotificationsGateway,
  ) {}
  
  async create(dto: CreateActividadDto, usuarioIdentificacion: number) {
    const actividad = this.actividadRepository.create({
      ...dto,
      usuario: { identificacion: usuarioIdentificacion },
      cultivo: dto.cultivo ? { id: dto.cultivo } : undefined,
    });
    return this.actividadRepository.save(actividad);
  }

  async findAll() {
    return this.actividadRepository.find({
      relations: ['usuario', 'cultivo'],
    });
  }

  async findOne(id: number) {
    return this.actividadRepository.findOne({
      where: { id },
      relations: ['usuario', 'cultivo'],
    });
  }

  async update(id: number, dto: UpdateActividadDto) {
    const updateData = {
      ...dto,
      usuario: dto.usuario ? { identificacion: dto.usuario } : undefined,
      cultivo: dto.cultivo ? { id: dto.cultivo } : undefined,
    };
    await this.actividadRepository.update(id, updateData);
    return this.findOne(id);
  }
  
  async remove(id: number) {
    const actividad = await this.findOne(id);
    if (!actividad) {
      return { message: 'Actividad no encontrada' };
    }
    await this.actividadRepository.delete(id);
    return { message: 'Actividad eliminada correctamente' };
  }

  async search(dto: SearchActividadDto) {
    // ... (este método no necesita cambios)
  }

async asignarActividad(dto: AsignarActividadDto) {
    const { cultivo: cultivoId, aprendices, titulo, descripcion, fecha } = dto;

    const cultivo = await this.cultivoRepository.findOneBy({ id: cultivoId });
    if (!cultivo) {
      throw new NotFoundException(`El cultivo con ID ${cultivoId} no fue encontrado.`);
    }

    if (aprendices.length === 0) {
      throw new BadRequestException('Debe seleccionar al menos un aprendiz.');
    }
    const usuariosEncontrados = await this.usuarioRepository.find({
      where: { identificacion: In(aprendices) },
    });
    if (usuariosEncontrados.length !== aprendices.length) {
      const idsEncontrados = usuariosEncontrados.map((u) => u.identificacion);
      const idsNoEncontrados = aprendices.filter((id) => !idsEncontrados.includes(id));
      throw new NotFoundException(`Los siguientes aprendices no existen: ${idsNoEncontrados.join(', ')}`);
    }

    const fechaActividad = new Date(fecha);
    const actividadesAGuardar: Actividad[] = [];

    for (const usuario of usuariosEncontrados) {
      const nuevaActividad = this.actividadRepository.create({
        titulo,
        descripcion,
        fecha: fechaActividad,
        cultivo,
        usuario: usuario,
        estado: 'pendiente',
      });
      actividadesAGuardar.push(nuevaActividad);
    }

    const actividadesGuardadas = await this.actividadRepository.save(actividadesAGuardar);

    for (const actividad of actividadesGuardadas) {
      // ✅ CORRECCIÓN: Verificar que el usuario exista antes de notificar
      if (actividad.usuario) {
        this.notificationsGateway.sendNotificationToUser(
          actividad.usuario.id,
          'nueva_actividad',
          {
            message: `Se te ha asignado una nueva actividad: ${actividad.titulo}`,
            actividad,
          },
        );
      }
    }

    return actividadesGuardadas;
  }
}