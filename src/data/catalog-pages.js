import products from './products.js';
import { categories } from './site.js';
import { pageSize } from '../lib/catalog-state.js';

export function catalogModels(category) {
  if (!category) {
    // Alternate tables and chairs on the combined listing. Category order stays stable.
    const tables = products.filter(p => p.category === 'stoly');
    const chairs = products.filter(p => p.category === 'stulya');
    return Array.from({ length: Math.max(tables.length, chairs.length) },
      (_, i) => [tables[i], chairs[i]]).flat().filter(Boolean);
  }
  return category.slug === 'obedennye-gruppy'
    ? products.filter(p => p.collections?.includes(category.slug))
    : products.filter(p => p.category === category.slug);
}

export const catalogRoutes = [null, ...categories].flatMap(category => {
  const models = catalogModels(category);
  const categoryPath = 'stoly-i-stulya' + (category ? '/' + category.slug : '');
  const label = category?.name || 'Столы и стулья';
  return Array.from({ length: Math.ceil(models.length / pageSize) }, (_, index) => {
    const pageNumber = index + 1;
    const start = index * pageSize;
    const end = Math.min(models.length, start + pageSize);
    return {
      path: index ? `${categoryPath}/page/${pageNumber}` : categoryPath,
      category, pageNumber, type: 'catalog', section: 'stoly-i-stulya',
      title: `${label} в Ельце${index ? ' — страница ' + pageNumber : ''}`,
      intro: index
        ? `${label} в Ельце. Модели ${start + 1}–${end} из ${models.length}. Сравните характеристики и варианты исполнения в каталоге ателье «Приоритет».`
        : category?.intro,
    };
  });
});

export function relatedModels(product) {
  const group = products.filter(p => p.category === product.category);
  const i = group.findIndex(p => p.id === product.id);
  const rotated = [...group.slice(i + 1), ...group.slice(0, i)];
  const score = p => Number(p.brand === product.brand) * 2 + Number(p.collections?.some(c => product.collections?.includes(c)));
  return rotated.sort((a, b) => score(b) - score(a)).slice(0, 3);
}
