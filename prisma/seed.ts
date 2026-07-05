import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  // Check if plans already exist
  const count = await prisma.membershipPlan.count()
  if (count === 0) {
    await prisma.membershipPlan.createMany({
      data: [
        {
          name: 'Basic',
          price: 9.99,
          billingInterval: 'month',
          description: 'Access to basic dashboard features',
        },
        {
          name: 'Pro',
          price: 29.99,
          billingInterval: 'month',
          description: 'Access to advanced tools and priority support',
        },
        {
          name: 'Enterprise',
          price: 99.99,
          billingInterval: 'month',
          description: 'Custom solutions and dedicated account manager',
        },
      ],
    })
    console.log('Seeded membership plans.')
  } else {
    console.log('Membership plans already exist.')
  }
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
