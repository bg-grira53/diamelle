import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, FindManyOptions } from 'typeorm';
import { Customer } from './entities/customer.entity';

@Injectable()
export class CustomersService {
  constructor(
    @InjectRepository(Customer)
    private customersRepository: Repository<Customer>,
  ) {}

  async findAll(query?: string): Promise<Customer[]> {
    const options: FindManyOptions<Customer> = { order: { createdAt: 'DESC' }, take: 20 };
    if (query) {
      const like = Like(`%${query}%`);
      options.where = [
        { firstName: like },
        { lastName: like },
        { phone: like },
        { customerCode: like },
      ];
    }
    return this.customersRepository.find(options);
  }

  async findOne(id: number): Promise<Customer> {
    const customer = await this.customersRepository.findOne({ where: { id } });
    if (!customer) {
      throw new NotFoundException(`Customer with ID ${id} not found`);
    }
    return customer;
  }

  async create(customerData: Partial<Customer>): Promise<Customer> {
    const count = await this.customersRepository.count();
    const customerCode = `CUST-${new Date().getFullYear()}-${(count + 1).toString().padStart(4, '0')}`;
    
    const customer = this.customersRepository.create({
      ...customerData,
      customerCode,
    });
    return this.customersRepository.save(customer);
  }

  async update(id: number, customerData: Partial<Customer>): Promise<Customer> {
    const customer = await this.findOne(id);
    Object.assign(customer, customerData);
    return this.customersRepository.save(customer);
  }

  async remove(id: number): Promise<void> {
    const customer = await this.findOne(id);
    customer.isActive = false;
    await this.customersRepository.save(customer);
  }

  async search(query: string): Promise<Customer[]> {
    return this.customersRepository
      .createQueryBuilder('customer')
      .where('customer.firstName ILIKE :query', { query: `%${query}%` })
      .orWhere('customer.lastName ILIKE :query', { query: `%${query}%` })
      .orWhere('customer.email ILIKE :query', { query: `%${query}%` })
      .orWhere('customer.phone ILIKE :query', { query: `%${query}%` })
      .orWhere('customer.customerCode ILIKE :query', { query: `%${query}%` })
      .take(10)
      .getMany();
  }
}
