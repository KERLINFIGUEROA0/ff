import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
} from 'typeorm';
import { Actividad } from '../../actividades/entities/actividade.entity';
import { Usuario } from '../../usuarios/entities/usuario.entity';

@Entity('evidencias')
export class Evidencia {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'text' })
  descripcion: string;

  @Column({ type: 'simple-array', nullable: true })
  fotos: string[];

  @CreateDateColumn()
  fecha_carga: Date;

  @ManyToOne(() => Actividad, (actividad) => actividad.evidencias)
  actividad: Actividad;

  @ManyToOne(() => Usuario)
  usuario: Usuario;
}