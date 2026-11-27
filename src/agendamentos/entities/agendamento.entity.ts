import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Pet } from '../../pets/entities/pet.entity.js';
import { Tutore } from '../../tutores/entities/tutore.entity.js';

@Entity('agendamentos')
export class Agendamento {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'data_agendamento', type: 'datetime' })
  dataAgendamento: Date;

  @Column({ name: 'tutor_id' })
  tutorId: number;

  @Column({ name: 'pet_id' })
  petId: number;

  @ManyToOne(() => Tutore, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'tutor_id' })
  tutor: Tutore;

  @ManyToOne(() => Pet, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'pet_id' })
  pet: Pet;
}
