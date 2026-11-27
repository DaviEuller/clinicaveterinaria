import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Pet } from '../../pets/entities/pet.entity.js';

@Entity('tutores')
export class Tutore {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 100 })
  nome: string;

  @Column({ length: 255 })
  cpf: string;

  @OneToMany(() => Pet, (pet) => pet.tutor)
  pets: Pet[];
}
