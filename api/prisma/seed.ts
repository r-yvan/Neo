import { PrismaClient, UserRole, EquipmentCategory } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding neo-db...');

  const passwordHash = await bcrypt.hash('Password123!', 10);

  const admin = await prisma.user.upsert({
    where: { phone: '250780000001' },
    update: {},
    create: {
      phone: '250780000001',
      fullName: 'Neo Admin',
      email: 'admin@neo.rw',
      passwordHash,
      roles: [UserRole.ADMIN, UserRole.OWNER, UserRole.RENTER],
      isVerified: true,
      nationalId: '1199900000000001',
      notificationSetting: { create: {} },
    },
  });

  const owner = await prisma.user.upsert({
    where: { phone: '250780000002' },
    update: {},
    create: {
      phone: '250780000002',
      fullName: 'Alice Owner',
      email: 'alice@neo.rw',
      passwordHash,
      roles: [UserRole.OWNER, UserRole.RENTER],
      isVerified: true,
      nationalId: '1199900000000002',
      notificationSetting: { create: {} },
    },
  });

  const renter = await prisma.user.upsert({
    where: { phone: '250780000003' },
    update: {},
    create: {
      phone: '250780000003',
      fullName: 'Bob Renter',
      email: 'bob@neo.rw',
      passwordHash,
      roles: [UserRole.RENTER],
      isVerified: true,
      nationalId: '1199900000000003',
      notificationSetting: { create: {} },
    },
  });

  const existing = await prisma.equipment.count({ where: { ownerId: owner.id } });
  if (existing === 0) {
    await prisma.equipment.createMany({
      data: [
        {
          ownerId: owner.id,
          title: 'White Plastic Chairs (50 pcs)',
          description: 'Clean stackable chairs for weddings and events',
          category: EquipmentCategory.CHAIRS,
          quantity: 50,
          pricePerDay: 15000,
          depositAmount: 5000,
          location: 'Kigali - Nyarugenge',
          latitude: -1.9441,
          longitude: 30.0619,
          images: [],
          isBoosted: true,
          boostedUntil: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        },
        {
          ownerId: owner.id,
          title: 'Round Banquet Tables (10)',
          description: 'Seats 8–10 people each',
          category: EquipmentCategory.TABLES,
          quantity: 10,
          pricePerDay: 20000,
          depositAmount: 8000,
          location: 'Kigali - Gasabo',
          latitude: -1.9355,
          longitude: 30.1086,
          images: [],
        },
        {
          ownerId: owner.id,
          title: 'Party Tent 5x10m',
          description: 'Waterproof tent with side walls',
          category: EquipmentCategory.TENTS,
          quantity: 2,
          pricePerDay: 45000,
          depositAmount: 20000,
          location: 'Kigali - Kicukiro',
          latitude: -1.9706,
          longitude: 30.1044,
          images: [],
        },
      ],
    });
  }

  // ------------------------------------------------------------- map demo
  // Bob shares his (approximate) location as a borrower.
  await prisma.user.update({
    where: { id: renter.id },
    data: {
      latitude: -1.9536,
      longitude: 30.0921,
      locationLabel: 'Kigali - Remera',
      showOnMap: true,
      mapNote: 'Need 80 chairs and a tent for a wedding next Saturday',
      locationUpdatedAt: new Date(),
    },
  });

  const demoLenders = [
    {
      phone: '250780000004',
      fullName: 'Eric Events Ltd',
      listings: [
        { title: 'JBL PA Speaker Set', category: EquipmentCategory.SPEAKERS, price: 35000, location: 'Kigali - Kimihurura', lat: -1.9520, lng: 30.0790 },
        { title: 'LED Fairy Lights (200m)', category: EquipmentCategory.LIGHTS, price: 12000, location: 'Kigali - Kimihurura', lat: -1.9532, lng: 30.0812 },
      ],
    },
    {
      phone: '250780000005',
      fullName: 'Kicukiro Power Rentals',
      listings: [
        { title: 'Silent Generator 7kVA', category: EquipmentCategory.GENERATORS, price: 40000, location: 'Kigali - Niboye', lat: -1.9815, lng: 30.1125 },
        { title: 'Cooler Boxes (6)', category: EquipmentCategory.COOLERS, price: 9000, location: 'Kigali - Niboye', lat: -1.9822, lng: 30.1140 },
      ],
    },
  ];
  for (const l of demoLenders) {
    const user = await prisma.user.upsert({
      where: { phone: l.phone },
      update: {},
      create: {
        phone: l.phone,
        fullName: l.fullName,
        passwordHash,
        roles: [UserRole.OWNER, UserRole.RENTER],
        isVerified: true,
        notificationSetting: { create: {} },
      },
    });
    if ((await prisma.equipment.count({ where: { ownerId: user.id } })) === 0) {
      await prisma.equipment.createMany({
        data: l.listings.map((x) => ({
          ownerId: user.id,
          title: x.title,
          category: x.category,
          quantity: 1,
          pricePerDay: x.price,
          location: x.location,
          latitude: x.lat,
          longitude: x.lng,
          images: [],
        })),
      });
    }
  }

  // Demo listing photos live in uploads/seed (see uploads/seed/ATTRIBUTION.md).
  // Only listings that still have no photos get them, so owner uploads are kept.
  const demoImages: Record<string, string[]> = {
    'White Plastic Chairs (50 pcs)': ['chairs-1.jpg', 'chairs-2.jpg'],
    'Round Banquet Tables (10)': ['tables-1.jpg', 'tables-2.jpg'],
    'Party Tent 5x10m': ['tent-1.jpg', 'tent-2.jpg'],
    'JBL PA Speaker Set': ['speakers-1.jpg', 'speakers-2.jpg'],
    'LED Fairy Lights (200m)': ['lights-1.jpg'],
    'Silent Generator 7kVA': ['generator-1.jpg', 'generator-2.jpg'],
    'Cooler Boxes (6)': ['cooler-1.jpg', 'cooler-2.jpg'],
  };
  for (const [title, files] of Object.entries(demoImages)) {
    await prisma.equipment.updateMany({
      where: { title, images: { isEmpty: true } },
      data: { images: files.map((f) => `/uploads/seed/${f}`) },
    });
  }

  const demoBorrowers = [
    { phone: '250780000006', fullName: 'Grace Uwase', lat: -1.9447, lng: 30.0590, label: 'Kigali - Nyamirambo', note: 'Graduation party for 60 guests — looking for tables & decor' },
    { phone: '250780000007', fullName: 'Patrick Mugisha', lat: -1.9300, lng: 30.1150, label: 'Kigali - Kibagabaga', note: 'Church event: sound system + 150 chairs, 2 days' },
  ];
  for (const b of demoBorrowers) {
    await prisma.user.upsert({
      where: { phone: b.phone },
      update: { locationUpdatedAt: new Date() },
      create: {
        phone: b.phone,
        fullName: b.fullName,
        passwordHash,
        roles: [UserRole.RENTER],
        latitude: b.lat,
        longitude: b.lng,
        locationLabel: b.label,
        showOnMap: true,
        mapNote: b.note,
        locationUpdatedAt: new Date(),
        notificationSetting: { create: {} },
      },
    });
  }

  const locCount = await prisma.location.count();
  if (locCount === 0) {
    await prisma.location.createMany({
      data: [
        { province: 'Kigali', district: 'Nyarugenge', sector: 'Nyarugenge', cell: 'Kiyovu' },
        { province: 'Kigali', district: 'Gasabo', sector: 'Remera', cell: 'Rukiri' },
        { province: 'Kigali', district: 'Kicukiro', sector: 'Gatenga', cell: 'Gatenga' },
        { province: 'Southern', district: 'Huye', sector: 'Ngoma', cell: 'Butare' },
        { province: 'Northern', district: 'Musanze', sector: 'Muhoza', cell: 'Cyabararika' },
      ],
    });
  }

  await prisma.appConfig.upsert({
    where: { key: 'commission_rate' },
    update: { value: '0.10' },
    create: { key: 'commission_rate', value: '0.10' },
  });
  await prisma.appConfig.upsert({
    where: { key: 'boost_fee_rwf' },
    update: { value: '3000' },
    create: { key: 'boost_fee_rwf', value: '3000' },
  });

  console.log('Seed complete:');
  console.log({
    admin: admin.phone,
    owner: owner.phone,
    renter: renter.phone,
    password: 'Password123!',
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
