// The eight concept products of the 3D Studio, in engine order. Gallery order is separate.
// `film` products are shown as filmed frames (media/film/<slug>): they open and close but do not turn.
export const studioPath = '/3d-proizvodi/';
export const products = [
  { slug: 'slusalice', short: 'Slušalice', name: 'Forma 01', type: 'Bežične slušalice' },
  { slug: 'lampa', short: 'Lampa', name: 'Luma 02', type: 'Stolna lampa', film: true },
  { slug: 'kofer', short: 'Kofer', name: 'Via 03', type: 'Putni kofer', film: true },
  { slug: 'sat', short: 'Sat', name: 'Tempo 04', type: 'Ručni sat' },
  { slug: 'parfem', short: 'Parfem', name: 'Olea 05', type: 'Parfemska bočica' },
  { slug: 'sofa', short: 'Sofa', name: 'Meko 06', type: 'Modularna sofa', film: true },
  { slug: 'felga', short: 'Felga', name: 'Rota 07', type: 'Aluminijska felga' },
  { slug: 'kuhinja', short: 'Kuhinja', name: 'Lina 08', type: 'Kuhinja po mjeri', film: true },
];
export const galleryOrder = ['sat', 'sofa', 'felga', 'kuhinja', 'slusalice', 'parfem', 'lampa', 'kofer'];
