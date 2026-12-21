import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { Test } from '@nestjs/testing';
import { ValidationPipe, type INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../../src/app.module.js';

describe('DispatchFlow API (E2E)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('registers sender & dispatcher, creates shipment, assigns, and updates status', async () => {
    const senderEmail = 'sender-' + Date.now() + '@dispatchflow.et';
    const dispatcherEmail = 'disp-' + Date.now() + '@dispatchflow.et';

    const senderReg = await request(app.getHttpServer())
      .post('/auth/register')
      .send({ name: 'Sender User', email: senderEmail, password: 'Password123!', role: 'sender' });
    expect([200, 201]).toContain(senderReg.status);
    const senderToken = senderReg.body.accessToken;

    const dispReg = await request(app.getHttpServer())
      .post('/auth/register')
      .send({ name: 'Dispatcher User', email: dispatcherEmail, password: 'Password123!', role: 'dispatcher' });
    expect([200, 201]).toContain(dispReg.status);
    const dispId = dispReg.body.user?.id ?? dispReg.body.id;
    const dispToken = dispReg.body.accessToken;

    const created = await request(app.getHttpServer())
      .post('/shipments')
      .set('Authorization', 'Bearer ' + senderToken)
      .send({ origin: 'Bole, Addis Ababa', destination: 'Adama, Oromia', weightKg: 5 });
    expect([200, 201]).toContain(created.status);
    const shipmentId = created.body.id;

    const assigned = await request(app.getHttpServer())
      .post('/shipments/' + shipmentId + '/assign')
      .set('Authorization', 'Bearer ' + dispToken)
      .send({ dispatcherId: dispId });
    expect([200, 201]).toContain(assigned.status);
    expect(assigned.body.status).toBe('ASSIGNED');

    const transitioned = await request(app.getHttpServer())
      .post('/shipments/' + shipmentId + '/status')
      .set('Authorization', 'Bearer ' + dispToken)
      .send({ status: 'IN_TRANSIT' });
    expect([200, 201]).toContain(transitioned.status);
    expect(transitioned.body.status).toBe('IN_TRANSIT');
  });
});
