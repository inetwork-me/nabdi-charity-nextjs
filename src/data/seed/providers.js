// Providers (WAVE1_SEED_MAP §8), all fictional. Haraka EN = "Haraka Physio Centre" as drawn (B 2009:3003 EN). Al-Ruya keeps the name drawn on its offer (Conflict 18).
import { tx } from './h'

export const providers = [
  { id: 'P-RUYA', name: tx('مستشفى عيون الرؤية التخصصي', 'Al-Ruya Eye Specialist Hospital'), short: tx('عيون الرؤية', 'Al-Ruya'), rating: 4.8, reviews: 212, city: tx('الرياض', 'Riyadh'), district: tx('الملقا', 'Al-Malqa'), phone: '011 482 9100', contact: tx('ريم الزهراني', 'Reem Al-Zahrani'), sinceHijriYear: 1446 },
  { id: 'P-BASEERA', name: tx('مركز بصيرة لطب العيون', 'Baseera Eye Centre'), short: tx('بصيرة', 'Baseera'), rating: 4.6, reviews: 148, city: tx('الرياض', 'Riyadh') },
  { id: 'P-NAHAR', name: tx('مستشفى النهار العام', 'Al-Nahar General Hospital'), short: tx('النهار', 'Al-Nahar'), rating: 4.2, reviews: 96, city: tx('الرياض', 'Riyadh') },
  { id: 'P-WATEEN', name: tx('مركز وتين للقلب', 'Wateen Heart Centre'), short: tx('وتين', 'Wateen'), rating: 4.7, reviews: 180, city: tx('الرياض', 'Riyadh') },
  { id: 'P-SAMA', name: tx('مستشفى سما الطبي', 'Sama Medical Hospital'), short: tx('سما', 'Sama'), rating: 4.4, reviews: 131, city: tx('الرياض', 'Riyadh') },
  { id: 'P-RAWA', name: tx('مستشفى رواء التخصصي', 'Rawa Specialist Hospital'), short: tx('رواء', 'Rawa'), rating: 4.6, reviews: 301, city: tx('الرياض', 'Riyadh'), district: tx('الصحافة', 'Al-Sahafa'), phone: '011 506 3300', contact: tx('د. منصور الحربي', 'Dr Mansour Al-Harbi'), vatNo: '310987654300003' },
  { id: 'P-NAJD', name: tx('مركز ابتسامة نجد لطب الأسنان', 'Najd Smile Dental Centre'), short: tx('مركز ابتسامة نجد', 'Najd Smile'), rating: 4.7, reviews: 164, city: tx('الرياض', 'Riyadh'), district: tx('النرجس', 'Al-Narjis'), phone: '011 230 7781', contact: tx('د. فيصل القرني', 'Dr Faisal Al-Qarni'), ibanMasked: 'SA03 •••• 4471' },
  { id: 'P-HARAKA', name: tx('مركز حركة للعلاج الطبيعي', 'Haraka Physio Centre'), short: tx('حركة', 'Haraka'), city: tx('الرياض', 'Riyadh') },
]

/**
 * Approved providers in Nabdi's network per specialty in Riyadh (the charity sees only the count it was sent to;
 * the network itself is Nabdi's). Publishing a case "sends to" this many (CH-0318: 9 orthopaedic providers, B 2009:8799).
 */
export const network = { ortho: 9, eye: 6, cardio: 4, neuro: 3, dental: 7, general: 8, physio: 5, ent: 4, gastro: 4, audio: 3 }
