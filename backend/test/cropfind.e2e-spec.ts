import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import cookieParser from 'cookie-parser';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { PrismaService } from '../src/shared/prisma/prisma.service.js';

describe('CropFind API (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  const createdProductIds: number[] = [];
  const createdOrderIds: number[] = [];

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.use(cookieParser());
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();

    prisma = app.get(PrismaService);
  });

  afterAll(async () => {
    if (createdOrderIds.length > 0) {
      await prisma.order.deleteMany({
        where: { id: { in: createdOrderIds } },
      });
    }
    if (createdProductIds.length > 0) {
      await prisma.product.deleteMany({
        where: { id: { in: createdProductIds } },
      });
    }
    await app.close();
  });

  it('GET /health responde ok', async () => {
    const res = await request(app.getHttpServer()).get('/health').expect(200);
    expect(res.body.status).toBe('ok');
  });

  it('GET /auth/me sin sesión responde 401', async () => {
    await request(app.getHttpServer()).get('/auth/me').expect(401);
  });

  it('POST /auth/login rechaza campos vacíos con 400', async () => {
    await request(app.getHttpServer())
      .post('/auth/login')
      .send({})
      .expect(400);
  });

  it('GET /companies/:slug devuelve perfil público sin email ni passwordHash', async () => {
    const res = await request(app.getHttpServer())
      .get('/companies/agroverde-sas')
      .expect(200);
    expect(res.body.company.empresa).toBe('AgroVerde SAS');
    expect(res.body.company.email).toBeUndefined();
    expect(res.body.company.passwordHash).toBeUndefined();
  });

  it('Cuenta no verificada recibe 403 al intentar publicar producto', async () => {
    const agent = request.agent(app.getHttpServer());
    await agent
      .post('/auth/login')
      .send({ email: 'bioherbal@test.com', password: '1234' })
      .expect(200);

    await agent
      .post('/products')
      .send({
        name: 'Producto bloqueado',
        category: 'Insumos',
        price: 10000,
        unit: 'kg',
        availableQty: 5,
      })
      .expect(403);
  });

  it('Flujo completo: login, validación, producto, inventario, pedido y follow', async () => {
    const seller = request.agent(app.getHttpServer());
    const buyer = request.agent(app.getHttpServer());

    const sellerLogin = await seller
      .post('/auth/login')
      .send({ email: 'agroverde@test.com', password: 'demo123' })
      .expect(200);
    expect(sellerLogin.body.user.verified).toBe(true);

    await seller.patch('/users/me').send({ empresa: '   ' }).expect(400);
    await seller.post('/products').send({}).expect(400);

    const createdProd = await seller
      .post('/products')
      .send({
        name: 'Cacao E2E Test',
        category: 'Cacao',
        price: 12000,
        unit: 'kg',
        availableQty: 10,
      })
      .expect(201);

    const productId = createdProd.body.product.id as number;
    createdProductIds.push(productId);

    await seller
      .post(`/inventory/${productId}/movements`)
      .send({ type: 'OUT', quantity: 50 })
      .expect(400);

    await buyer
      .post('/auth/login')
      .send({ email: 'frutiandes@test.com', password: '1234' })
      .expect(200);

    await buyer.post('/follows/agroverde-sas').expect(201);

    const orderRes = await buyer
      .post('/orders')
      .send({ items: [{ productId, qty: 3 }], notes: 'Prueba E2E' })
      .expect(201);

    createdOrderIds.push(orderRes.body.order.id as number);
    expect(orderRes.body.order.totalCop).toBe(36000);

    const invRes = await seller.get('/inventory').expect(200);
    const invItem = invRes.body.items.find(
      (item: { productId: number; stock: number }) =>
        item.productId === productId,
    );
    expect(invItem?.stock).toBe(7);

    await buyer.delete('/follows/agroverde-sas').expect(200);
  });
});
