import { Column, Entity, PrimaryColumn, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class System {
  @PrimaryColumn()
  id: number;

  @Column({ nullable: true })
  login_id?: string;

  @Column({ unique: true, nullable: true })
  bp_token?: string;

  @Column({ unique: true, nullable: true })
  access_token?: string;

  @Column({ unique: true, nullable: true })
  login_api: string;

  @Column({ unique: true, nullable: true })
  events_list_api: string;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  created_at: Date;

  @Column({
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
  })
  updated_at: Date;

  @Column({ type: 'timestamp', nullable: true })
  deleted_at: Date;
}
