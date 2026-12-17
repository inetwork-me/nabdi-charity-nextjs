// Providers (WAVE1_SEED_MAP §8), all fictional. contactRole = the Payment tab's contact label (B 2004:4: coordinator ·
// dentist · surgeon); slotTime = the time a provider confirms when it takes the case (Al-Ruya 8:00, B 2021:64). Haraka EN = "Haraka Physio Centre" as drawn (B 2009:3003 EN). Al-Ruya keeps the name drawn on its offer (Conflict 18).
import { tx } from './h'

export const providers = [
  { id: 'P-RUYA', name: tx('مستشفى عيون الرؤية التخصصي', 'Al-Ruya Eye Specialist Hospital'), short: tx('عيون الرؤية', 'Al-Ruya'), rating: 4.8, reviews: 212, city: tx('الرياض', 'Riyadh'), district: tx('الملقا', 'Al-Malqa'), phone: '011 482 9100', contact: tx('ريم الزهراني', 'Reem Al-Zahrani'), contactRole: 'coordinator', slotTime: '08:00', ibanMasked: 'SA62 •••• 2208', vatNo: '311204587600003', sinceHijriYear: 1446, completedBefore: 2 },
  { id: 'P-BASEERA', name: tx('مركز بصيرة لطب العيون', 'Baseera Eye Centre'), short: tx('بصيرة', 'Baseera'), rating: 4.6, reviews: 148, city: tx('الرياض', 'Riyadh'), sinceHijriYear: 1447 },
  { id: 'P-NAHAR', name: tx('مستشفى النهار العام', 'Al-Nahar General Hospital'), short: tx('النهار', 'Al-Nahar'), rating: 4.2, reviews: 96, city: tx('الرياض', 'Riyadh'), sinceHijriYear: 1445 },
  { id: 'P-WATEEN', name: tx('مركز وتين للقلب', 'Wateen Heart Centre'), short: tx('وتين', 'Wateen'), rating: 4.7, reviews: 180, city: tx('الرياض', 'Riyadh') },
  { id: 'P-SAMA', name: tx('مستشفى سما الطبي', 'Sama Medical Hospital'), short: tx('سما', 'Sama'), rating: 4.4, reviews: 131, city: tx('الرياض', 'Riyadh'), vatNo: '310742093500003', ibanMasked: 'SA80 •••• 5119' },
  { id: 'P-RAWA', name: tx('مستشفى رواء التخصصي', 'Rawa Specialist Hospital'), short: tx('رواء', 'Rawa'), rating: 4.6, reviews: 301, city: tx('الرياض', 'Riyadh'), district: tx('الصحافة', 'Al-Sahafa'), phone: '011 506 3300', contact: tx('د. منصور الحربي', 'Dr Mansour Al-Harbi'), contactRole: 'surgeon', vatNo: '310987654300003', ibanMasked: 'SA15 •••• 7730' },
  { id: 'P-NAJD', name: tx('مركز ابتسامة نجد لطب الأسنان', 'Najd Smile Dental Centre'), short: tx('مركز ابتسامة نجد', 'Najd Smile'), rating: 4.7, reviews: 164, city: tx('الرياض', 'Riyadh'), district: tx('النرجس', 'Al-Narjis'), phone: '011 230 7781', contact: tx('د. فيصل القرني', 'Dr Faisal Al-Qarni'), contactRole: 'dentist', ibanMasked: 'SA03 •••• 4471', vatNo: '310556218900003' },
  { id: 'P-HARAKA', name: tx('مركز حركة للعلاج الطبيعي', 'Haraka Physio Centre'), short: tx('حركة', 'Haraka'), city: tx('الرياض', 'Riyadh'), vatNo: '311630481200003', ibanMasked: 'SA27 •••• 3854' },
]

/**
 * Approved providers in Nabdi's network per city and specialty (the charity sees only the count it was sent to;
 * the network itself is Nabdi's). Publishing a case "sends to" this many (CH-0318: 9 orthopaedic providers, B 2009:8799).
 */
export const network = {
  riyadh: { ortho: 9, eye: 6, cardio: 4, neuro: 3, dental: 7, general: 8, physio: 5, ent: 4, gastro: 4, audio: 3 },
  jeddah: { ortho: 7, eye: 5, cardio: 3, neuro: 2, dental: 6, general: 6, physio: 4, ent: 3, gastro: 3, audio: 2 },
  makkah: { ortho: 4, eye: 3, cardio: 2, neuro: 1, dental: 4, general: 4, physio: 2, ent: 2, gastro: 2, audio: 1 },
  madinah: { ortho: 4, eye: 3, cardio: 2, neuro: 1, dental: 4, general: 4, physio: 2, ent: 2, gastro: 2, audio: 1 },
  dammam: { ortho: 5, eye: 4, cardio: 3, neuro: 2, dental: 5, general: 5, physio: 3, ent: 2, gastro: 2, audio: 2 },
  qassim: { ortho: 3, eye: 2, cardio: 1, neuro: 1, dental: 3, general: 3, physio: 2, ent: 1, gastro: 1, audio: 1 },
  abha: { ortho: 2, eye: 2, cardio: 1, neuro: 1, dental: 3, general: 3, physio: 1, ent: 1, gastro: 1, audio: 1 },
  tabuk: { ortho: 2, eye: 1, cardio: 1, neuro: 1, dental: 2, general: 2, physio: 1, ent: 1, gastro: 1, audio: 1 },
  hail: { ortho: 2, eye: 1, cardio: 1, neuro: 1, dental: 2, general: 2, physio: 1, ent: 1, gastro: 1, audio: 1 },
  jazan: { ortho: 2, eye: 1, cardio: 1, neuro: 1, dental: 2, general: 2, physio: 1, ent: 1, gastro: 1, audio: 1 },
}
