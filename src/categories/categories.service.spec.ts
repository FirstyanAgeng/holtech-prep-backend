import { CategoriesService } from './categories.service';

describe('CategoriesService', () => {
  const mockRepo: any = {
    create: jest.fn().mockImplementation((p) => p),
    save: jest.fn().mockImplementation((p) => Promise.resolve({ id: 1, ...p })),
    find: jest.fn().mockResolvedValue([]),
    findOne: jest.fn().mockResolvedValue(null),
    remove: jest.fn().mockResolvedValue(null),
  };

  const service = new CategoriesService(mockRepo as any);

  it('creates a category', async () => {
    const res = await service.create({ name: 'c1' } as any);
    expect(mockRepo.create).toHaveBeenCalled();
    expect(res).toHaveProperty('id', 1);
  });

  it('findAll returns array', async () => {
    const res = await service.findAll();
    expect(Array.isArray(res)).toBe(true);
  });
});
