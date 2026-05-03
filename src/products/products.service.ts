import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from '../entities/product.entity';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { Category } from '../entities/category.entity';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product) private repo: any,
    @InjectRepository(Category) private catRepo: any,
  ) {}

  async create(dto: CreateProductDto) {
    const product = this.repo.create({
      name: dto.name,
      price: dto.price,
      stock: dto.stock,
    });
    if (dto.categoryId) {
      const cat = await this.catRepo.findOne({ where: { id: dto.categoryId } });
      if (cat) product.category = cat;
    }
    return this.repo.save(product);
  }

  async findAll(options?: { categoryId?: number; q?: string; order?: string }) {
    const qb = this.repo
      .createQueryBuilder('p')
      .leftJoinAndSelect('p.category', 'c');
    if (options?.categoryId)
      qb.andWhere('c.id = :cid', { cid: options.categoryId });
    if (options?.q)
      qb.andWhere('LOWER(p.name) LIKE :q', {
        q: `%${options.q.toLowerCase()}%`,
      });
    if (options?.order === 'price_asc') qb.orderBy('p.price', 'ASC');
    if (options?.order === 'price_desc') qb.orderBy('p.price', 'DESC');
    if (options?.order === 'stock_desc') qb.orderBy('p.stock', 'DESC');
    return qb.getMany();
  }

  async findOne(id: number) {
    const p = await this.repo.findOne({
      where: { id },
      relations: ['category'],
    });
    if (!p) throw new NotFoundException('Product not found');
    return p;
  }

  async update(id: number, dto: UpdateProductDto) {
    const product = await this.findOne(id);
    if (dto.name !== undefined) product.name = dto.name;
    if (dto.price !== undefined) product.price = dto.price;
    if (dto.stock !== undefined) product.stock = dto.stock;
    if (dto.categoryId !== undefined) {
      const cat = await this.catRepo.findOne({ where: { id: dto.categoryId } });
      product.category = cat ?? null;
    }
    return this.repo.save(product);
  }

  async remove(id: number) {
    const product = await this.findOne(id);
    return this.repo.remove(product);
  }
}
