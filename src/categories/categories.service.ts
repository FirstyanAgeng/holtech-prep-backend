import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Category } from '../entities/category.entity';

@Injectable()
export class CategoriesService {
  constructor(@InjectRepository(Category) private repo: any) {}

  create(payload: Partial<Category>) {
    const item = this.repo.create(payload);
    return this.repo.save(item);
  }

  findAll() {
    return this.repo.find();
  }

  async findOne(id: number) {
    const c = await this.repo.findOne({ where: { id } });
    if (!c) throw new NotFoundException('Category not found');
    return c;
  }

  async update(id: number, payload: Partial<Category>) {
    const c = await this.findOne(id);
    Object.assign(c, payload);
    return this.repo.save(c);
  }

  async remove(id: number) {
    const c = await this.findOne(id);
    return this.repo.remove(c);
  }
}
