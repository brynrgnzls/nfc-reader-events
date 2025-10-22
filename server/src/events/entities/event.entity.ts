import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('events')
export class Event {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'uuid', unique: true })
  uuid: string;

  @Column()
  name: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({ type: 'boolean', default: false })
  with_pre_registration: boolean;

  @Column({ type: 'int', nullable: true })
  max_participants?: number;

  @Column({ type: 'boolean', default: false })
  is_public: boolean;

  @Column({ type: 'text', nullable: true })
  venue?: string;

  @Column({ type: 'timestamp', nullable: true })
  date_from?: Date;

  @Column({ type: 'timestamp', nullable: true })
  date_to?: Date;

  @Column({ type: 'timestamp', nullable: true })
  pre_registration_start?: Date;

  @Column({ type: 'timestamp', nullable: true })
  pre_registration_end?: Date;

  @Column({ type: 'timestamp', nullable: true })
  scanning_start?: Date;

  @Column({ type: 'timestamp', nullable: true })
  scanning_end?: Date;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updated_at: Date;

  @Column({ type: 'timestamp', nullable: true })
  deleted_at?: Date;

  @Column({ type: 'int', nullable: true })
  created_by?: number;

  @Column({ type: 'boolean', default: true })
  is_active: boolean;

  @Column({ type: 'boolean', default: false })
  is_registration_active: boolean;

  @Column({ type: 'boolean', default: false })
  is_scanning_active: boolean;

  @Column({ type: 'text', nullable: true })
  scanning_status?: string;

  @Column({ type: 'text', nullable: true })
  date_from_formal?: string;

  @Column({ type: 'text', nullable: true })
  date_to_formal?: string;

  @Column({ type: 'text', nullable: true })
  pre_registration_start_formal?: string;

  @Column({ type: 'text', nullable: true })
  pre_registration_end_formal?: string;

  @Column({ type: 'text', nullable: true })
  scanning_start_formal?: string;

  @Column({ type: 'text', nullable: true })
  scanning_end_formal?: string;
}
