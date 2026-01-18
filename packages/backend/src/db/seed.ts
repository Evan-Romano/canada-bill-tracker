import { getDb, saveDatabase } from './index.js'
import { criteria } from './schema.js'

const CRITERIA_DATA = [
  {
    name: 'Charter Compliance',
    description: 'Impact on Charter of Rights and Freedoms - evaluates how the bill affects fundamental freedoms, democratic rights, mobility rights, legal rights, equality rights, language rights, and minority education rights.',
    weight: 1.5,
    subCategories: JSON.stringify([
      'Fundamental Freedoms (s.2)',
      'Democratic Rights (s.3-5)',
      'Mobility Rights (s.6)',
      'Legal Rights (s.7-14)',
      'Equality Rights (s.15)',
      'Language Rights (s.16-22)',
      'Minority Education Rights (s.23)',
    ]),
  },
  {
    name: 'Federalism & Jurisdiction',
    description: 'Evaluates whether the bill respects the constitutional division of powers between federal and provincial governments under sections 91 and 92 of the Constitution Act, 1867.',
    weight: 1.0,
    subCategories: JSON.stringify([
      'Federal Powers (s.91)',
      'Provincial Powers (s.92)',
      'Concurrent Powers',
      'POGG Clause',
    ]),
  },
  {
    name: 'Indigenous Rights (s.35)',
    description: 'Impact on Aboriginal and treaty rights protected under section 35 of the Constitution Act, 1982. Considers duty to consult, UNDRIP alignment, and traditional territory impacts.',
    weight: 1.5,
    subCategories: JSON.stringify([
      'Aboriginal Rights',
      'Treaty Rights',
      'Duty to Consult',
      'UNDRIP Alignment',
      'Traditional Territory',
    ]),
  },
  {
    name: 'Privacy Impact',
    description: 'Evaluates implications for personal privacy, data collection, surveillance powers, and information sharing. Considers alignment with Privacy Act and PIPEDA principles.',
    weight: 1.0,
    subCategories: JSON.stringify([
      'Data Collection',
      'Surveillance Powers',
      'Information Sharing',
      'Consent Requirements',
      'Data Retention',
    ]),
  },
  {
    name: 'Fiscal Responsibility',
    description: 'Assesses the financial implications for taxpayers, including direct costs, economic impacts, and long-term fiscal sustainability.',
    weight: 1.0,
    subCategories: JSON.stringify([
      'Direct Costs',
      'Economic Impact',
      'Long-term Sustainability',
      'Taxation Changes',
    ]),
  },
  {
    name: 'Democratic Accountability',
    description: 'Evaluates transparency provisions, oversight mechanisms, and respect for parliamentary process. Considers delegation of powers and reporting requirements.',
    weight: 1.0,
    subCategories: JSON.stringify([
      'Transparency',
      'Oversight Mechanisms',
      'Parliamentary Process',
      'Delegated Powers',
      'Reporting Requirements',
    ]),
  },
  {
    name: 'Environmental Impact',
    description: 'Assesses effects on climate, sustainability, natural resources, and environmental protection. Considers alignment with Paris Agreement commitments.',
    weight: 1.0,
    subCategories: JSON.stringify([
      'Climate Impact',
      'Sustainability',
      'Natural Resources',
      'Environmental Protection',
      'Paris Agreement Alignment',
    ]),
  },
]

async function seed() {
  console.log('Initializing database...')
  const db = await getDb()

  console.log('Seeding criteria...')

  for (const criterion of CRITERIA_DATA) {
    try {
      await db.insert(criteria).values(criterion).onConflictDoNothing()
      console.log(`  ✓ ${criterion.name}`)
    } catch (err) {
      console.log(`  - ${criterion.name} (already exists)`)
    }
  }

  saveDatabase()
  console.log('Done!')
}

seed().catch(console.error)
