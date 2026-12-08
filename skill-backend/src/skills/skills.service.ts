import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Skill } from './skill.entity';
import { User } from '../users/user.entity';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class SkillsService {
  constructor(
    @InjectRepository(Skill) private skillsRepo: Repository<Skill>,
    @InjectRepository(User) private usersRepo: Repository<User>,
    private notifications: NotificationsService,
  ) {}

  async addSkill(userId: string, body: any) {
    const { name, proficiency, yearsUsed, monthsUsed, skillType } = body;
    if (!name || !proficiency) throw new BadRequestException('Skill name and proficiency required');
    const skill = this.skillsRepo.create({ name, proficiency, yearsUsed: yearsUsed || 0, monthsUsed: monthsUsed || 0, skillType, userId });
    await this.skillsRepo.save(skill);
    await this.notifications.create(userId, 'New Skill Added', `${name} was added to your profile.`);
    return this.getUser(userId);
  }

  async bulkAddSkills(userId: string, skills: any[]) {
    if (!skills?.length) throw new BadRequestException('No skills provided');
    const entities = skills.map(({ name, proficiency, yearsUsed, monthsUsed, skillType }) => {
      if (!name || !proficiency) throw new BadRequestException('Skill name and proficiency required');
      return this.skillsRepo.create({ name, proficiency, yearsUsed: yearsUsed || 0, monthsUsed: monthsUsed || 0, skillType, userId });
    });
    await this.skillsRepo.save(entities);
    await this.notifications.create(
      userId,
      'New Skills Added',
      `${entities.length} skill${entities.length === 1 ? '' : 's'} added to your profile.`,
    );
    return this.getUser(userId);
  }

  async updateSkill(userId: string, skillId: string, body: any) {
    const skill = await this.skillsRepo.findOne({ where: { id: skillId, userId } });
    if (!skill) throw new NotFoundException('Skill not found');
    await this.skillsRepo.update(skillId, body);
    return this.getUser(userId);
  }

  async deleteSkill(userId: string, skillId: string) {
    await this.skillsRepo.delete({ id: skillId, userId });
    return this.getUser(userId);
  }

  private async getUser(userId: string) {
    const user = await this.usersRepo.findOne({ where: { id: userId } });
    const { password, ...rest } = user;
    return rest;
  }
}
