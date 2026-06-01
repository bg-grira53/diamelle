import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from './entities/product.entity';
import { ProductCategory } from './entities/product-category.entity';
import { User, UserRole } from '../users/entities/user.entity';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private productsRepository: Repository<Product>,
    @InjectRepository(ProductCategory)
    private categoriesRepository: Repository<ProductCategory>,
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

  async search(q: string): Promise<Product[]> {
    return this.productsRepository.createQueryBuilder('product')
      .leftJoinAndSelect('product.category', 'category')
      .where('(product.article_number ILIKE :q OR product.designation ILIKE :q OR product.name ILIKE :q)', { q: `%${q}%` })
      // Exclude existing-type articles with no stock (already sold)
      .andWhere("(product.item_type = 'production' OR product.stock_quantity > 0)")
      .orderBy('product.articleNumber', 'ASC')
      .take(10)
      .getMany();
  }

  async findAll(categoryId?: number): Promise<Product[]> {
    const query = this.productsRepository.createQueryBuilder('product')
      .leftJoinAndSelect('product.category', 'category')
      .orderBy('product.name', 'ASC');
    
    if (categoryId) {
      query.andWhere('product.categoryId = :categoryId', { categoryId });
    }
    
    return query.getMany();
  }

  async findById(id: number): Promise<Product> {
    const product = await this.productsRepository.findOne({
      where: { id },
      relations: ['category']
    });
    if (!product) throw new NotFoundException(`Product ${id} not found`);
    return product;
  }

  async create(data: Partial<Product>): Promise<Product> {
    const product = this.productsRepository.create(data);
    if (!product.articleNumber) {
      const year = new Date().getFullYear();
      const count = await this.productsRepository.count();
      product.articleNumber = `ART-${year}-${(count + 1).toString().padStart(4, '0')}`;
    }
    // Physical articles start with 1 unit in stock; production articles have no stock yet
    if ((product as any).itemType !== 'production' && !product.stockQuantity) {
      product.stockQuantity = 1;
    }
    return this.productsRepository.save(product);
  }

  async update(id: number, data: Partial<Product>): Promise<Product> {
    await this.productsRepository.update(id, data);
    return this.findById(id);
  }

  async remove(id: number): Promise<void> {
    const product = await this.findById(id);
    await this.productsRepository.remove(product);
  }

  async getCategories(): Promise<ProductCategory[]> {
    return this.categoriesRepository.find();
  }

  async createCategory(data: Partial<ProductCategory>): Promise<ProductCategory> {
    const category = this.categoriesRepository.create(data);
    return this.categoriesRepository.save(category);
  }

  async getArtisans(): Promise<User[]> {
    return this.usersRepository.find({
      where: [
        { role: UserRole.CRAFTSMAN, isActive: true },
        { role: UserRole.DESIGNER, isActive: true }
      ],
      select: ['id', 'firstName', 'lastName', 'role']
    });
  }
}
