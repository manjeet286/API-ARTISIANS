import { Entity ,PrimaryGeneratedColumn,Column,CreateDateColumn,ManyToOne } from "typeorm";
import { User } from "src/users/user.entity";
@Entity('verification_tokens')
export class VerificationToken {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  otpHash: string;

  @Column()
  expiresAt: Date;

  @Column({ default: false })
  used: boolean;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  user: User;

  @CreateDateColumn()
  createdAt: Date;
}
