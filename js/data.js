// Cyprus Quest data layer: curated landmarks (baked coordinates), live OpenStreetMap places
// (Overpass API) and live Wikipedia photos and descriptions.

export const CYPRUS = { s: 34.45, w: 32.15, n: 35.75, e: 34.65 };

export const REGIONS = [
  { id: 'nicosia', n: 'Nicosia', el: 'Λευκωσία', lat: 35.17, lng: 33.36 },
  { id: 'limassol', n: 'Limassol', el: 'Λεμεσός', lat: 34.70, lng: 33.02 },
  { id: 'larnaca', n: 'Larnaca', el: 'Λάρνακα', lat: 34.90, lng: 33.55 },
  { id: 'paphos', n: 'Paphos', el: 'Πάφος', lat: 34.82, lng: 32.45 },
  { id: 'famagusta', n: 'Famagusta & Ayia Napa', el: 'Αμμόχωστος & Αγία Νάπα', lat: 35.05, lng: 33.95 },
  { id: 'kyrenia', n: 'Kyrenia coast', el: 'Ακτή Κερύνειας', lat: 35.33, lng: 33.25 },
  { id: 'troodos', n: 'Troodos mountains', el: 'Βουνά Τροόδους', lat: 34.94, lng: 32.86 },
  { id: 'karpas', n: 'Karpas peninsula', el: 'Χερσόνησος Καρπασίας', lat: 35.57, lng: 34.33 },
];

// Categories: label, colour, small white glyph (24x24, stroke)
export const CATS = {
  ancient: { l: 'Ancient site', el: 'Αρχαίος χώρος', c: '#b5651d', g: '<path d="M4 9l8-5 8 5zM6 10v8M10 10v8M14 10v8M18 10v8M4 20h16"/>' },
  castle: { l: 'Castle', el: 'Κάστρο', c: '#7a5a3a', g: '<path d="M4 20V8h3v3h2V8h2v3h2V8h2v3h2V8h3v12zM10 20v-4h4v4"/>' },
  faith: { l: 'Monastery & church', el: 'Μοναστήρι & εκκλησία', c: '#6d5bd0', g: '<path d="M12 2v4M10 4h4M6 20v-7a6 6 0 0 1 12 0v7zM4 20h16M10 20v-4h4v4"/>' },
  nature: { l: 'Nature', el: 'Φύση', c: '#3a8a4f', g: '<path d="M2 20l7-12 4 6 3-4 6 10z"/>' },
  beach: { l: 'Beach', el: 'Παραλία', c: '#0e8bd0', g: '<path d="M4 12a8 8 0 0 1 16 0zM12 12v7M3 20q3-2 6 0t6 0 6 0"/>' },
  village: { l: 'Village', el: 'Χωριό', c: '#d8553a', g: '<path d="M3 20v-7l5-4 5 4v7zM13 20v-9l4-3 4 3v9M7 20v-3h2v3"/>' },
  town: { l: 'Town', el: 'Πόλη', c: '#c0392b', g: '<path d="M3 20V9h6v11M9 20V4h7v16M16 20v-8h5v8M2 20h20"/>' },
  museum: { l: 'Museum', el: 'Μουσείο', c: '#8e5a9b', g: '<path d="M3 9l9-5 9 5zM5 10v7M9.5 10v7M14.5 10v7M19 10v7M3 19h18"/>' },
  taste: { l: 'Restaurant & taverna', el: 'Εστιατόριο & ταβέρνα', c: '#e67e22', g: '<path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M16 3c-2 1-3 4-3 7h3v11"/>' },
  cafe: { l: 'Café & bakery', el: 'Καφέ & φούρνος', c: '#8d5524', g: '<path d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM16 10h2a2 2 0 0 1 0 4h-2M8 3v3M12 3v3"/>' },
  wine: { l: 'Winery', el: 'Οινοποιείο', c: '#8e1b3a', g: '<path d="M8 3h8l-1 6a3 3 0 0 1-6 0zM12 12v7M8 20h8"/>' },
  view: { l: 'Viewpoint', el: 'Σημείο θέας', c: '#16a085', g: '<path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6-10-6-10-6z"/><circle cx="12" cy="12" r="3"/>' },
  sight: { l: 'Sight', el: 'Αξιοθέατο', c: '#d4a017', g: '<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.3 6L12 16.5 6.6 19.4l1.3-6L3.4 9.3l6-.7z"/>' },
  street: { l: 'Street & market', el: 'Δρόμος & αγορά', c: '#e84393', g: '<path d="M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2"/>' },
};

// t = Wikipedia title (for live photo + description), r = region
export const PLACES = [
  // ancient
  { id: 'kourion', n: 'Kourion', t: 'Kourion', c: 'ancient', lat: 34.6642, lng: 32.8877, r: 'limassol' },
  { id: 'amathus', n: 'Amathus', t: 'Amathus', c: 'ancient', lat: 34.7125, lng: 33.1417, r: 'limassol' },
  { id: 'salamis', n: 'Salamis', t: 'Salamis, Cyprus', c: 'ancient', lat: 35.1833, lng: 33.9, r: 'famagusta' },
  { id: 'tombs', n: 'Tombs of the Kings', t: 'Tombs of the Kings (Paphos)', c: 'ancient', lat: 34.775, lng: 32.4069, r: 'paphos' },
  { id: 'neapaphos', n: 'Paphos Archaeological Park', t: 'Nea Paphos (ancient city)', c: 'ancient', lat: 34.756, lng: 32.408, r: 'paphos' },
  { id: 'khirokitia', n: 'Choirokoitia', t: 'Khirokitia', c: 'ancient', lat: 34.7967, lng: 33.3437, r: 'larnaca' },
  { id: 'soli', n: 'Soli', t: 'Soli, Cyprus', c: 'ancient', lat: 35.14, lng: 32.811, r: 'nicosia' },
  { id: 'kition', n: 'Kition', t: 'Kition', c: 'ancient', lat: 34.9233, lng: 33.6305, r: 'larnaca' },
  { id: 'tamassos', n: 'Tamassos', t: 'Tamassos', c: 'ancient', lat: 35.035, lng: 33.25, r: 'nicosia' },
  { id: 'kamares', n: 'Kamares Aqueduct', t: 'Kamares Aqueduct', c: 'ancient', lat: 34.9121, lng: 33.5987, r: 'larnaca' },
  // castles
  { id: 'kolossi', n: 'Kolossi Castle', t: 'Kolossi Castle', c: 'castle', lat: 34.6653, lng: 32.934, r: 'limassol' },
  { id: 'kantara', n: 'Kantara Castle', t: 'Kantara Castle', c: 'castle', lat: 35.4064, lng: 33.9233, r: 'famagusta' },
  { id: 'hilarion', n: 'Saint Hilarion Castle', t: 'Saint Hilarion Castle', c: 'castle', lat: 35.3125, lng: 33.2811, r: 'kyrenia' },
  { id: 'buffavento', n: 'Buffavento Castle', t: 'Buffavento Castle', c: 'castle', lat: 35.2875, lng: 33.4103, r: 'kyrenia' },
  { id: 'kyreniacastle', n: 'Kyrenia Castle', t: 'Kyrenia Castle', c: 'castle', lat: 35.3414, lng: 33.3222, r: 'kyrenia' },
  { id: 'othello', n: 'Othello Castle', t: 'Othello Castle', c: 'castle', lat: 35.1259, lng: 33.942, r: 'famagusta' },
  { id: 'limassolcastle', n: 'Limassol Castle', t: 'Limassol Castle', c: 'castle', lat: 34.672, lng: 33.0418, r: 'limassol' },
  { id: 'paphoscastle', n: 'Paphos Castle', t: 'Paphos Castle', c: 'castle', lat: 34.7536, lng: 32.4064, r: 'paphos' },
  // faith
  { id: 'kykkos', n: 'Kykkos Monastery', t: 'Kykkos Monastery', c: 'faith', lat: 34.984, lng: 32.741, r: 'troodos' },
  { id: 'stavrovouni', n: 'Stavrovouni Monastery', t: 'Stavrovouni Monastery', c: 'faith', lat: 34.8859, lng: 33.4355, r: 'larnaca' },
  { id: 'machairas', n: 'Machairas Monastery', t: 'Machairas Monastery', c: 'faith', lat: 34.9406, lng: 33.1909, r: 'nicosia' },
  { id: 'apostolos', n: 'Apostolos Andreas Monastery', t: 'Apostolos Andreas Monastery', c: 'faith', lat: 35.6593, lng: 34.5738, r: 'karpas' },
  { id: 'neophytos', n: 'Agios Neophytos Monastery', t: 'Agios Neophytos Monastery', c: 'faith', lat: 34.725, lng: 32.6042, r: 'paphos' },
  { id: 'chrysoroyiatissa', n: 'Chrysoroyiatissa Monastery', t: 'Chrysoroyiatissa Monastery', c: 'faith', lat: 34.9101, lng: 32.6186, r: 'paphos' },
  { id: 'araka', n: 'Panagia tou Araka', t: 'Panagia tou Araka', c: 'faith', lat: 34.9655, lng: 33.0071, r: 'troodos' },
  { id: 'stegis', n: 'St Nicholas of the Roof', t: 'Church of St. Nicholas of the Roof', c: 'faith', lat: 34.9773, lng: 32.8895, r: 'troodos' },
  { id: 'lazarus', n: 'Church of Saint Lazarus', t: 'Church of Saint Lazarus, Larnaca', c: 'faith', lat: 34.9115, lng: 33.6348, r: 'larnaca' },
  { id: 'bellapais', n: 'Bellapais Abbey', t: 'Bellapais Abbey', c: 'faith', lat: 35.3066, lng: 33.3547, r: 'kyrenia' },
  { id: 'selimiye', n: 'Selimiye Mosque', t: 'Selimiye Mosque, Nicosia', c: 'faith', lat: 35.1765, lng: 33.3645, r: 'nicosia' },
  { id: 'halasultan', n: 'Hala Sultan Tekke', t: 'Hala Sultan Tekke', c: 'faith', lat: 34.8853, lng: 33.61, r: 'larnaca' },
  // nature
  { id: 'petra', n: "Aphrodite's Rock", t: 'Petra tou Romiou', c: 'nature', lat: 34.6635, lng: 32.627, r: 'paphos' },
  { id: 'capegreco', n: 'Cape Greco', t: 'Cape Greco', c: 'nature', lat: 34.9622, lng: 34.0773, r: 'famagusta' },
  { id: 'olympus', n: 'Mount Olympus', t: 'Mount Olympus (Cyprus)', c: 'nature', lat: 34.9364, lng: 32.8633, r: 'troodos' },
  { id: 'caledonia', n: 'Caledonia Waterfalls', t: 'Caledonia Waterfalls', c: 'nature', lat: 34.9006, lng: 32.8697, r: 'troodos' },
  { id: 'saltlake', n: 'Larnaca Salt Lake', t: 'Larnaca Salt Lake', c: 'nature', lat: 34.9, lng: 33.6167, r: 'larnaca' },
  { id: 'akamas', n: 'Akamas Peninsula', t: 'Akamas', c: 'nature', lat: 35.04, lng: 32.32, r: 'paphos' },
  { id: 'karpas', n: 'Karpas Peninsula', t: 'Karpas Peninsula', c: 'nature', lat: 35.5278, lng: 34.2773, r: 'karpas' },
  { id: 'capeandreas', n: 'Cape Apostolos Andreas', t: 'Cape Apostolos Andreas', c: 'nature', lat: 35.695, lng: 34.5867, r: 'karpas' },
  { id: 'zenobia', n: 'Zenobia shipwreck', t: 'MS Zenobia', c: 'nature', lat: 34.8894, lng: 33.6508, r: 'larnaca', nophoto: 1 },
  // beaches
  { id: 'nissi', n: 'Nissi Beach', t: 'Nissi Beach', c: 'beach', lat: 34.988, lng: 33.969, r: 'famagusta' },
  { id: 'figtree', n: 'Fig Tree Bay', t: 'Fig Tree Bay', c: 'beach', lat: 35.0128, lng: 34.0589, r: 'famagusta' },
  { id: 'goldenbeach', n: 'Golden Beach', t: 'Golden Beach, Cyprus', c: 'beach', lat: 35.6411, lng: 34.544, r: 'karpas' },
  // villages
  { id: 'omodos', n: 'Omodos', t: 'Omodos', c: 'village', lat: 34.8481, lng: 32.8083, r: 'troodos' },
  { id: 'kakopetria', n: 'Kakopetria', t: 'Kakopetria', c: 'village', lat: 34.9833, lng: 32.9, r: 'troodos' },
  { id: 'platres', n: 'Platres', t: 'Platres', c: 'village', lat: 34.8869, lng: 32.8628, r: 'troodos' },
  { id: 'fikardou', n: 'Fikardou', t: 'Fikardou', c: 'village', lat: 34.9589, lng: 33.1711, r: 'nicosia' },
  { id: 'kalopanagiotis', n: 'Kalopanagiotis', t: 'Kalopanagiotis', c: 'village', lat: 34.9919, lng: 32.8292, r: 'troodos' },
  { id: 'pedoulas', n: 'Pedoulas', t: 'Pedoulas', c: 'village', lat: 34.9675, lng: 32.8286, r: 'troodos' },
  { id: 'prodromos', n: 'Prodromos', t: 'Prodromos, Cyprus', c: 'village', lat: 34.9483, lng: 32.8294, r: 'troodos' },
  { id: 'agros', n: 'Agros', t: 'Agros, Cyprus', c: 'village', lat: 34.9167, lng: 33.0167, r: 'troodos' },
  { id: 'lefkara', n: 'Lefkara', t: 'Pano Lefkara', c: 'village', lat: 34.8667, lng: 33.3069, r: 'larnaca' },
  { id: 'lysos', n: 'Lysos', t: 'Lysos', c: 'village', lat: 34.9956, lng: 32.5117, r: 'paphos' },
  { id: 'pissouri', n: 'Pissouri', t: 'Pissouri', c: 'village', lat: 34.6667, lng: 32.7, r: 'limassol' },
  { id: 'latchi', n: 'Latchi', t: 'Latchi', c: 'village', lat: 35.0381, lng: 32.3936, r: 'paphos' },
  { id: 'kouklia', n: 'Kouklia', t: 'Kouklia', c: 'village', lat: 34.7074, lng: 32.5734, r: 'paphos' },
  { id: 'kiti', n: 'Kiti', t: 'Kiti, Cyprus', c: 'village', lat: 34.8472, lng: 33.5719, r: 'larnaca' },
  { id: 'lapithos', n: 'Lapithos', t: 'Lapithos', c: 'village', lat: 35.3367, lng: 33.1742, r: 'kyrenia' },
  { id: 'rizokarpaso', n: 'Rizokarpaso', t: 'Rizokarpaso', c: 'village', lat: 35.5986, lng: 34.3806, r: 'karpas' },
  // towns
  { id: 'nicosia', n: 'Nicosia', t: 'Nicosia', c: 'town', lat: 35.1725, lng: 33.365, r: 'nicosia' },
  { id: 'limassol', n: 'Limassol', t: 'Limassol', c: 'town', lat: 34.6747, lng: 33.0442, r: 'limassol' },
  { id: 'larnaca', n: 'Larnaca', t: 'Larnaca', c: 'town', lat: 34.9167, lng: 33.6333, r: 'larnaca' },
  { id: 'paphos', n: 'Paphos', t: 'Paphos', c: 'town', lat: 34.7667, lng: 32.4167, r: 'paphos' },
  { id: 'famagusta', n: 'Famagusta', t: 'Famagusta', c: 'town', lat: 35.125, lng: 33.9417, r: 'famagusta' },
  { id: 'kyrenia', n: 'Kyrenia', t: 'Kyrenia', c: 'town', lat: 35.3403, lng: 33.3192, r: 'kyrenia' },
  { id: 'ayianapa', n: 'Ayia Napa', t: 'Ayia Napa', c: 'town', lat: 34.9877, lng: 33.9997, r: 'famagusta' },
  { id: 'polis', n: 'Polis', t: 'Polis, Cyprus', c: 'town', lat: 35.0333, lng: 32.4333, r: 'paphos' },
  { id: 'protaras', n: 'Protaras', t: 'Protaras', c: 'town', lat: 35.015, lng: 34.0542, r: 'famagusta' },
  // culture
  { id: 'cyprusmuseum', n: 'Cyprus Museum', t: 'Cyprus Museum', c: 'museum', lat: 35.1717, lng: 33.3553, r: 'nicosia' },
  { id: 'leventis', n: 'Leventis Museum', t: 'Leventis Municipal Museum of Nicosia', c: 'museum', lat: 35.1706, lng: 33.3617, r: 'nicosia' },
  { id: 'ledra', n: 'Ledra Street', t: 'Ledra Street', c: 'street', lat: 35.1744, lng: 33.3614, r: 'nicosia' },
];

const EL = { kourion: 'Κούριο', amathus: 'Αμαθούντα', salamis: 'Σαλαμίνα', tombs: 'Τάφοι των Βασιλέων', neapaphos: 'Αρχαιολογικό Πάρκο Πάφου', khirokitia: 'Χοιροκοιτία', soli: 'Σόλοι', kition: 'Κίτιο', tamassos: 'Ταμασσός', kamares: 'Υδραγωγείο Καμάρες', kolossi: 'Κάστρο Κολοσσίου', kantara: 'Κάστρο Καντάρας', hilarion: 'Κάστρο Αγίου Ιλαρίωνα', buffavento: 'Κάστρο Βουφαβέντο', kyreniacastle: 'Κάστρο Κερύνειας', othello: 'Πύργος του Οθέλλου', limassolcastle: 'Κάστρο Λεμεσού', paphoscastle: 'Κάστρο Πάφου', kykkos: 'Μονή Κύκκου', stavrovouni: 'Μονή Σταυροβουνίου', machairas: 'Μονή Μαχαιρά', apostolos: 'Μονή Αποστόλου Ανδρέα', neophytos: 'Μονή Αγίου Νεοφύτου', chrysoroyiatissa: 'Μονή Χρυσορρογιάτισσας', araka: 'Παναγία του Άρακα', stegis: 'Άγιος Νικόλαος της Στέγης', lazarus: 'Ναός Αγίου Λαζάρου', bellapais: 'Αβαείο Μπελλαπάις', selimiye: 'Τέμενος Σελιμιγιέ', halasultan: 'Τεκές Χαλά Σουλτάν', petra: 'Πέτρα του Ρωμιού', capegreco: 'Κάβο Γκρέκο', olympus: 'Όλυμπος', caledonia: 'Καταρράκτης Καληδονίων', saltlake: 'Αλυκή Λάρνακας', akamas: 'Χερσόνησος Ακάμα', karpas: 'Χερσόνησος Καρπασίας', capeandreas: 'Ακρωτήριο Αποστόλου Ανδρέα', zenobia: 'Ναυάγιο Ζηνοβία', nissi: 'Παραλία Νησί', figtree: 'Κόλπος της Συκιάς', goldenbeach: 'Χρυσή Αμμουδιά', omodos: 'Όμοδος', kakopetria: 'Κακοπετριά', platres: 'Πλάτρες', fikardou: 'Φικάρδου', kalopanagiotis: 'Καλοπαναγιώτης', pedoulas: 'Πεδουλάς', prodromos: 'Πρόδρομος', agros: 'Άγρος', lefkara: 'Λεύκαρα', lysos: 'Λυσός', pissouri: 'Πισσούρι', latchi: 'Λατσί', kouklia: 'Κούκλια', kiti: 'Κίτι', lapithos: 'Λάπηθος', rizokarpaso: 'Ριζοκάρπασο', nicosia: 'Λευκωσία', limassol: 'Λεμεσός', larnaca: 'Λάρνακα', paphos: 'Πάφος', famagusta: 'Αμμόχωστος', kyrenia: 'Κερύνεια', ayianapa: 'Αγία Νάπα', polis: 'Πόλη Χρυσοχούς', protaras: 'Πρωταράς', cyprusmuseum: 'Κυπριακό Μουσείο', leventis: 'Μουσείο Λεβέντη', ledra: 'Οδός Λήδρας' };
for (const p of PLACES) p.el = EL[p.id] || p.n;

// Category groups for the simple filter chips
export const GROUPS = {
  sights: { l: 'Sights', el: 'Αξιοθέατα', c: '#b5651d', cats: ['ancient', 'castle', 'faith', 'museum', 'sight', 'view', 'street'] },
  food: { l: 'Food & coffee', el: 'Φαγητό & καφές', c: '#e67e22', cats: ['taste', 'cafe', 'wine'] },
  nature: { l: 'Nature & beaches', el: 'Φύση & παραλίες', c: '#3a8a4f', cats: ['nature', 'beach'] },
  towns: { l: 'Villages & towns', el: 'Χωριά & πόλεις', c: '#d8553a', cats: ['village', 'town'] },
};
export const groupOf = c => Object.keys(GROUPS).find(g => GROUPS[g].cats.includes(c)) || 'sights';
export const TOWNS = PLACES.filter(p => p.c === 'town' && ['nicosia', 'limassol', 'larnaca', 'paphos', 'famagusta', 'kyrenia'].includes(p.id));

export const QUESTS = [
  { id: 'castles', n: 'Castle hunter', d: 'Visit 4 castles', nel: 'Κυνηγός κάστρων', del: 'Επισκέψου 4 κάστρα', need: 4, f: s => s.c === 'castle' },
  { id: 'ancient', n: 'Ancient Cyprus', d: 'Visit 4 ancient sites', nel: 'Αρχαία Κύπρος', del: 'Επισκέψου 4 αρχαίους χώρους', need: 4, f: s => s.c === 'ancient' },
  { id: 'faith', n: 'Monastery trail', d: 'Visit 4 monasteries, churches or mosques', nel: 'Διαδρομή μοναστηριών', del: 'Επισκέψου 4 μοναστήρια, εκκλησίες ή τεμένη', need: 4, f: s => s.c === 'faith' },
  { id: 'beach', n: 'Beach life', d: 'Visit 5 beaches', nel: 'Ζωή στην παραλία', del: 'Επισκέψου 5 παραλίες', need: 5, f: s => s.c === 'beach' },
  { id: 'meze', n: 'Meze marathon', d: 'Check in at 5 restaurants or tavernas', nel: 'Μαραθώνιος μεζέ', del: 'Σταμάτα σε 5 εστιατόρια ή ταβέρνες', need: 5, f: s => s.c === 'taste' },
  { id: 'coffee', n: 'Coffee crawl', d: 'Check in at 5 cafés or bakeries', nel: 'Γύρος καφέ', del: 'Σταμάτα σε 5 καφέ ή φούρνους', need: 5, f: s => s.c === 'cafe' },
  { id: 'mountain', n: 'Mountain villages', d: 'Visit 4 places in the Troodos mountains', nel: 'Ορεινά χωριά', del: 'Επισκέψου 4 μέρη στο Τρόοδος', need: 4, f: s => s.r === 'troodos' },
  { id: 'cities', n: 'City hopper', d: 'Visit the 6 main towns', nel: 'Από πόλη σε πόλη', del: 'Επισκέψου τις 6 μεγάλες πόλεις', need: 6, f: s => ['nicosia', 'limassol', 'larnaca', 'paphos', 'famagusta', 'kyrenia'].includes(s.id) },
  { id: 'capes', n: 'Cape to cape', d: "Cape Greco, Cape Apostolos Andreas and Akamas", nel: 'Από κάβο σε κάβο', del: 'Κάβο Γκρέκο, Ακρωτήριο Αποστόλου Ανδρέα και Ακάμας', need: 3, f: s => ['capegreco', 'capeandreas', 'akamas'].includes(s.id) },
  { id: 'island', n: 'Island explorer', d: 'Get a stamp in all 8 regions', nel: 'Εξερευνητής του νησιού', del: 'Πάρε σφραγίδα και στις 8 περιοχές', need: 8, region: true },
  { id: 'views', n: 'Sightseer', d: 'Visit 6 viewpoints, sights or museums', nel: 'Περιηγητής', del: 'Επισκέψου 6 σημεία θέας, αξιοθέατα ή μουσεία', need: 6, f: s => ['view', 'sight', 'museum'].includes(s.c) },
  { id: 'wine', n: 'Wine route', d: 'Visit 2 wineries', nel: 'Δρόμος του κρασιού', del: 'Επισκέψου 2 οινοποιεία', need: 2, f: s => s.c === 'wine' },
];

export function dist(a1, o1, a2, o2) { const R = 6371, r = Math.PI / 180, dA = (a2 - a1) * r, dO = (o2 - o1) * r; const h = Math.sin(dA / 2) ** 2 + Math.cos(a1 * r) * Math.cos(a2 * r) * Math.sin(dO / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); }
export function regionOf(lat, lng) { let b = REGIONS[0], bd = 1e9; for (const r of REGIONS) { const d = dist(lat, lng, r.lat, r.lng); if (d < bd) { bd = d; b = r; } } return b.id; }

/* ---------- small cache helpers ---------- */
const mem = new Map();
function cget(k, ttl) { if (mem.has(k)) return mem.get(k); try { const v = JSON.parse(localStorage.getItem('cq_c_' + k)); if (v && Date.now() - v.t < ttl) { mem.set(k, v.d); return v.d; } } catch (e) {} return null; }
function cset(k, d) { mem.set(k, d); try { localStorage.setItem('cq_c_' + k, JSON.stringify({ t: Date.now(), d })); } catch (e) { try { for (const key of Object.keys(localStorage)) if (key.startsWith('cq_c_osm')) localStorage.removeItem(key); } catch (e2) {} } }

/* ---------- Wikipedia: live photos and summaries (English or Greek) ---------- */
const WIKI = 'https://en.wikipedia.org/w/api.php', WIKI_EL = 'https://el.wikipedia.org/w/api.php';
function backMap(q) { const back = {}; for (const r of [...(q.normalized || []), ...(q.redirects || [])]) back[r.to] = back[r.from] || r.from; return back; }
export async function wikiInfo(titles, lang = 'en') {
  const out = {}, need = [];
  for (const t of titles) { const c = cget(`w${lang}_` + t, 7 * 864e5); if (c) out[t] = c; else need.push(t); }
  for (let i = 0; i < need.length; i += 20) {
    const chunk = need.slice(i, i + 20);
    const u = `${WIKI}?action=query&format=json&origin=*&redirects=1&prop=pageimages|extracts|description${lang === 'el' ? '|langlinks&lllang=el&lllimit=max' : ''}&piprop=thumbnail&pithumbsize=800&exintro=1&explaintext=1&exsentences=3&exlimit=max&titles=${encodeURIComponent(chunk.join('|'))}`;
    try {
      const j = await (await fetch(u)).json(); const back = backMap(j.query); const got = [];
      for (const p of Object.values(j.query.pages || {})) {
        if (p.missing !== undefined) continue; let orig = p.title; while (back[orig]) orig = back[orig];
        const v = { img: p.thumbnail ? p.thumbnail.source : null, ex: (p.extract || '').slice(0, 600), d: p.description || '', url: 'https://en.wikipedia.org/wiki/' + encodeURIComponent(p.title.replace(/ /g, '_')) };
        if (lang === 'el' && p.langlinks && p.langlinks[0]) v.elt = p.langlinks[0]['*'];
        out[orig] = v; got.push(orig);
      }
      if (lang === 'el') {
        const elts = got.map(t => out[t].elt).filter(Boolean);
        if (elts.length) {
          const j2 = await (await fetch(`${WIKI_EL}?action=query&format=json&origin=*&redirects=1&prop=extracts&exintro=1&explaintext=1&exsentences=3&exlimit=max&titles=${encodeURIComponent(elts.join('|'))}`)).json();
          const back2 = backMap(j2.query), ex = {};
          for (const p of Object.values(j2.query.pages || {})) { let o = p.title; while (back2[o]) o = back2[o]; if (p.extract) ex[o] = { ex: p.extract.slice(0, 600), title: p.title }; }
          for (const t of got) { const v = out[t]; if (v.elt && ex[v.elt]) { v.ex = ex[v.elt].ex; v.url = 'https://el.wikipedia.org/wiki/' + encodeURIComponent(ex[v.elt].title.replace(/ /g, '_')); } }
        }
      }
      for (const t of got) cset(`w${lang}_` + t, out[t]);
    } catch (e) { /* offline: return what we have */ }
  }
  return out;
}
export async function wikiOne(title, lang = 'en') { return (await wikiInfo([title], lang))[title] || null; }
// Small photos for map pins and mini-games
export async function wikiThumbs(titles, size = 200) {
  const out = {}, need = [];
  for (const t of titles) { const c = cget(`wt${size}_` + t, 7 * 864e5); if (c !== null) out[t] = c; else need.push(t); }
  for (let i = 0; i < need.length; i += 45) {
    const chunk = need.slice(i, i + 45);
    try {
      const j = await (await fetch(`${WIKI}?action=query&format=json&origin=*&redirects=1&prop=pageimages&piprop=thumbnail&pithumbsize=${size}&titles=${encodeURIComponent(chunk.join('|'))}`)).json();
      const back = backMap(j.query);
      for (const p of Object.values(j.query.pages || {})) { let o = p.title; while (back[o]) o = back[o]; const v = p.thumbnail ? p.thumbnail.source : ''; out[o] = v; cset(`wt${size}_` + o, v); }
    } catch (e) {}
  }
  return out;
}

/* ---------- OpenStreetMap: live places via Overpass ---------- */
const OVERPASS = ['https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter'];
function osmCat(t) {
  if (t.amenity === 'restaurant' || t.amenity === 'fast_food') return 'taste';
  if (t.amenity === 'cafe' || t.shop === 'bakery' || t.shop === 'pastry') return 'cafe';
  if (t.craft === 'winery' || t.shop === 'wine') return 'wine';
  if (t.natural === 'beach') return 'beach';
  if (t.historic === 'castle') return 'castle';
  if (t.historic === 'archaeological_site' || t.historic === 'ruins') return 'ancient';
  if (t.historic === 'monastery' || t.amenity === 'monastery') return 'faith';
  if (t.tourism === 'museum') return 'museum';
  if (t.tourism === 'viewpoint') return 'view';
  if (t.waterway === 'waterfall' || t.natural === 'peak') return 'nature';
  if (t.tourism === 'attraction') return 'sight';
  return null;
}
function clean(s, n) { return typeof s === 'string' ? s.replace(/[\u0000-\u001f]/g, '').slice(0, n) : ''; }
// Daily snapshot of every place in Cyprus, saved into this site by .github/workflows/places.yml.
let idxP = null;
function snapIndex() { return idxP ||= fetch('data/osm/index.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : null).catch(() => null); }
export async function placesUpdated() { const i = await snapIndex(); return i && i.updated ? i.updated : null; }
// Load places for one 0.1° tile: from the daily snapshot first, live from Overpass if there is none yet.
export async function osmTile(ty, tx) {
  const k = `${ty}_${tx}`;
  if (mem.has('snap_' + k)) return mem.get('snap_' + k);
  const idx = await snapIndex();
  if (idx && idx.tiles) {
    if (!idx.tiles[k]) { mem.set('snap_' + k, []); return []; }
    try { const r = await fetch(`data/osm/${k}.json?v=${encodeURIComponent(idx.updated)}`); if (r.ok) { const out = await r.json(); mem.set('snap_' + k, out); return out; } } catch (e) {}
  }
  const key = `osm_${ty}_${tx}`, hit = cget(key, 12 * 36e5); if (hit) return hit;
  const s = (ty / 10).toFixed(1), w = (tx / 10).toFixed(1), n = ((ty + 1) / 10).toFixed(1), e = ((tx + 1) / 10).toFixed(1), bb = `(${s},${w},${n},${e})`;
  const q = `[out:json][timeout:25];(nwr["amenity"~"^(restaurant|cafe)$"]["name"]${bb};nwr["shop"="bakery"]["name"]${bb};nwr["craft"="winery"]["name"]${bb};nwr["natural"="beach"]["name"]${bb};nwr["historic"~"^(castle|archaeological_site|monastery|ruins)$"]["name"]${bb};nwr["tourism"~"^(museum|viewpoint|attraction)$"]["name"]${bb};nwr["waterway"="waterfall"]["name"]${bb};nwr["natural"="peak"]["name"]${bb};);out center tags 500;`;
  for (const url of OVERPASS) {
    try {
      const r = await fetch(url, { method: 'POST', body: 'data=' + encodeURIComponent(q), headers: { 'Content-Type': 'application/x-www-form-urlencoded' } });
      if (!r.ok) continue;
      const j = await r.json(); const out = [];
      for (const el of j.elements || []) {
        const t = el.tags || {}, c = osmCat(t); if (!c) continue;
        const lat = el.lat ?? el.center?.lat, lng = el.lon ?? el.center?.lon; if (typeof lat !== 'number') continue;
        out.push({ id: `o${el.type[0]}${el.id}`, n: clean(t['name:en'] || t.name, 60), loc: t['name:en'] && t.name !== t['name:en'] ? clean(t.name, 60) : '', c, lat: +lat.toFixed(5), lng: +lng.toFixed(5), cu: clean(t.cuisine, 60).replace(/;/g, ', ').replace(/_/g, ' '), oh: clean(t.opening_hours, 80), web: /^https:\/\//.test(t.website || t['contact:website'] || '') ? clean(t.website || t['contact:website'], 200) : '', wp: clean((t.wikipedia || '').replace(/^en:/, ''), 80), ele: t.ele ? clean(t.ele, 8) : '' });
      }
      cset(key, out); return out;
    } catch (e) { /* try the next mirror */ }
  }
  return null;
}

/* ---------- seeded random ---------- */
export function rng(seed) { let s = 0; for (const ch of String(seed)) s = (s * 31 + ch.charCodeAt(0)) >>> 0; s = s || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
export function pick(r, a) { return a[Math.floor(r() * a.length)]; }
export function shuffle(r, a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
