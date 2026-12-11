// Concern categories (from the clinic's condition list) and the body regions that map to them.
export const CATEGORIES = [
  {
    id: 'musculo',
    title: 'Musculoskeletal Health',
    items: [
      'Joint pain and arthritis-related complaints',
      'Back pain',
      'Muscular pain',
      'Spinal and mobility-related complaints',
    ],
  },
  {
    id: 'gi',
    title: 'Gastrointestinal & Digestive Health',
    items: [
      'Gastric and digestive complaints',
      'Gastroesophageal reflux disease (GERD)',
      'Acidity and heartburn',
      'Gastritis',
      'Peptic ulcer disease',
      'Gut microbiome health',
    ],
  },
  {
    id: 'anorectal',
    title: 'Anorectal Health',
    items: [
      'Haemorrhoids (piles)',
      'Anal fissures',
      'Pain and discomfort during bowel movements',
      'Rectal bleeding concerns',
    ],
  },
  {
    id: 'respiratory',
    title: 'Respiratory & Allergy Health',
    items: [
      'Common cold and cough',
      'Sinusitis',
      'Allergic rhinitis',
      'Asthma',
      'Respiratory allergy concerns',
    ],
  },
  {
    id: 'kidney',
    title: 'Kidney & Urinary Health',
    items: ['Kidney stones', 'Proteinuria', 'Kidney health concerns', 'Urinary health concerns'],
  },
  {
    id: 'mens',
    title: "Men's Wellness",
    items: [
      'Male reproductive wellness',
      'Fertility-related concerns',
      'Urinary and prostate health',
      'Age-related hormonal health',
    ],
  },
  {
    id: 'womens',
    title: "Women's Wellness",
    items: ['PCOS-related concerns', 'Irregular menstrual cycles', 'Painful menstruation', 'Hormonal health'],
  },
  {
    id: 'liver',
    title: 'Liver & Metabolic Health',
    items: [
      'Fatty liver disease',
      'Metabolic dysfunction-associated steatotic liver disease (MASLD)',
      'Metabolic health concerns',
    ],
  },
  {
    id: 'skin',
    title: 'Dermatological & Skin Health',
    items: [
      'General skin health',
      'Common skin disorders',
      'Inflammatory skin conditions',
      'Allergic skin conditions',
    ],
  },
  {
    id: 'vascular',
    title: 'Vascular & Venous Health',
    items: ['Varicose veins', 'Leg heaviness and swelling associated with venous disorders'],
  },
  {
    id: 'neuro',
    title: 'Neurological Health',
    items: [
      'Migraine and recurrent headaches',
      'Burning sensation in the feet',
      'Nerve-related pain and sensory complaints',
      'Tingling and numbness',
    ],
  },
]

// Body regions on the 3D figure. `pins` are the glowing points (x, y, z) in figure space.
export const REGIONS = [
  { id: 'head', label: 'Head', categories: ['neuro'], pins: [[0, 1.7, 0.12]] },
  { id: 'chest', label: 'Chest & Lungs', categories: ['respiratory'], pins: [[0, 1.33, 0.14]] },
  { id: 'stomach', label: 'Stomach & Gut', categories: ['gi'], pins: [[0, 1.12, 0.14]] },
  { id: 'liver', label: 'Liver (upper right abdomen)', categories: ['liver'], pins: [[-0.1, 1.16, 0.12]] },
  { id: 'kidney', label: 'Kidneys & Urinary tract', categories: ['kidney'], pins: [[-0.19, 1.0, -0.03], [0.19, 1.0, -0.03]] },
  { id: 'pelvis', label: 'Pelvis & Lower abdomen', categories: ['mens', 'womens', 'anorectal'], pins: [[0, 0.94, 0.12]] },
  { id: 'spine', label: 'Back & Spine', categories: ['musculo'], pins: [[0, 1.25, -0.12]] },
  {
    id: 'joints',
    label: 'Shoulders & Knees',
    categories: ['musculo'],
    pins: [[-0.3, 1.44, 0.02], [0.3, 1.44, 0.02], [-0.125, 0.48, 0.07], [0.125, 0.48, 0.07]],
  },
  { id: 'legs', label: 'Legs & Veins', categories: ['vascular'], pins: [[-0.12, 0.7, 0.08], [0.12, 0.25, 0.08]] },
  { id: 'feet', label: 'Feet', categories: ['neuro'], pins: [[-0.125, 0.05, 0.12], [0.125, 0.05, 0.12]] },
  { id: 'skin', label: 'Arms & Skin', categories: ['skin'], pins: [[-0.4, 0.95, 0.07], [0.4, 0.95, 0.07]] },
]

export const conditionsFor = (regionId) => {
  const region = REGIONS.find((r) => r.id === regionId)
  if (!region) return []
  return CATEGORIES.filter((c) => region.categories.includes(c.id))
}
