import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const DEMO_USERS = [
  {
    email: 'agroverde@test.com',
    password: 'demo123',
    empresa: 'AgroVerde SAS',
    sector: 'Cacao',
    location: 'Valle del Cauca',
    verified: true,
    slug: 'agroverde-sas',
    tipo: 'empresa' as const,
  },
  {
    email: 'frutiandes@test.com',
    password: '1234',
    empresa: 'FrutiAndes Ltda.',
    sector: 'Frutas',
    location: 'Antioquia',
    verified: true,
    slug: 'frutiandes',
    tipo: 'empresa' as const,
  },
  {
    email: 'cafesur@test.com',
    password: '1234',
    empresa: 'CafeSur Colombia',
    sector: 'Café',
    location: 'Huila',
    verified: true,
    slug: 'cafesur-colombia',
    tipo: 'empresa' as const,
  },
  {
    email: 'agropack@test.com',
    password: '1234',
    empresa: 'AgroPack Solutions',
    sector: 'Insumos',
    location: 'Bogotá D.C.',
    verified: true,
    slug: 'agropack-solutions',
    tipo: 'empresa' as const,
  },
  {
    email: 'bioherbal@test.com',
    password: '1234',
    empresa: 'BioHerbal del Campo',
    sector: 'Insumos',
    location: 'Nariño',
    verified: false,
    slug: 'bioherbal-del-campo',
    tipo: 'empresa' as const,
  },
  {
    email: 'tropico@test.com',
    password: '1234',
    empresa: 'Trópico Cacao SAS',
    sector: 'Cacao',
    location: 'Santander',
    verified: true,
    slug: 'tropico-cacao-sas',
    tipo: 'empresa' as const,
  },
  {
    email: 'carlos@test.com',
    password: '1234',
    empresa: 'Carlos Ramírez',
    sector: 'Hortalizas',
    location: 'Cundinamarca',
    verified: false,
    slug: 'carlos-ramirez',
    tipo: 'persona' as const,
  },
];

async function main() {
  for (const user of DEMO_USERS) {
    const passwordHash = await bcrypt.hash(user.password, 12);
    await prisma.user.upsert({
      where: { email: user.email },
      update: {
        empresa: user.empresa,
        sector: user.sector,
        location: user.location,
        verified: user.verified,
        slug: user.slug,
        tipo: user.tipo,
      },
      create: {
        email: user.email,
        passwordHash,
        empresa: user.empresa,
        sector: user.sector,
        location: user.location,
        verified: user.verified,
        slug: user.slug,
        tipo: user.tipo,
      },
    });
  }
  console.log(`Seed completado: ${DEMO_USERS.length} usuarios demo sincronizados.`);
}

main()
  .catch((error) => {
    console.error('Error en seed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
