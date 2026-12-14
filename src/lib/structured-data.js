import { business, categories } from '../data/site.js';

function ancestors(page) {
  const catalog = ['Столы и стулья', 'stoly-i-stulya/'];
  if (page.type === 'project') return [['Наши работы', 'projects/']];
  if (page.type === 'service' && page.path.includes('/')) return [['Корпусная мебель', 'korpusnaya-mebel/']];
  if (page.product) {
    const category = categories.find(c => c.slug === page.product.category);
    return [catalog, [category.name, catalog[1] + category.slug + '/']];
  }
  if (page.type === 'catalog') {
    if (page.pageNumber > 1) return page.category ? [catalog, [page.category.name, catalog[1] + page.category.slug + '/']] : [catalog];
    return page.category ? [catalog] : [];
  }
  return [];
}

export function structuredData(page, root, canonical, title, image) {
  const place = business.places[0];
  const [longitude, latitude] = place.mapCenter.split(',').map(Number);
  const shop = {
    '@type': 'FurnitureStore', '@id': root + '#atelier',
    name: 'Ателье мебели «' + business.name + '»', url: root,
    image: new URL('assets/dining.webp', root).href,
    telephone: place.tel,
    address: {
      '@type': 'PostalAddress', addressCountry: 'RU', addressRegion: 'Липецкая область',
      addressLocality: 'Елец', streetAddress: 'ул. ' + place.address,
    },
    geo: { '@type': 'GeoCoordinates', latitude, longitude },
    openingHoursSpecification: place.hours.map((text, index) => {
      const [opens, closes] = text.split(': ')[1].split('–');
      return {
        '@type': 'OpeningHoursSpecification', opens, closes,
        dayOfWeek: (index ? ['Saturday','Sunday'] : ['Monday','Tuesday','Wednesday','Thursday','Friday'])
          .map(day => 'https://schema.org/' + day),
      };
    }),
    sameAs: ['https://vk.com/prioritet12', 'https://yandex.ru/maps/org/prioritet/204265907018/'],
  };
  const graph = [shop];
  const publisher = { '@id': shop['@id'] };
  if (!page) {
    graph.push({ '@type': 'WebSite', '@id': root + '#website', url: root, name: shop.name, publisher, inLanguage: 'ru-RU' });
  } else {
    const name = page.pageNumber > 1 ? 'Страница ' + page.pageNumber
      : page.project?.name || page.category?.name || (page.type === 'catalog' ? 'Столы и стулья' : page.title);
    const trail = [['Главная', ''], ...ancestors(page), [name, canonical]];
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: trail.map(([name, path], index) => ({
        '@type': 'ListItem', position: index + 1, name, item: new URL(path, root).href,
      })),
    });
    if (page.service) graph.push({
      '@type': 'Service', name: page.service.name, url: canonical,
      areaServed: { '@type': 'City', name: 'Елец' }, provider: publisher, image,
    });
    if (page.project) graph.push({
      '@type': 'ImageGallery', name: title, url: canonical, description: page.intro, image, publisher,
    });
  }
  return { '@context': 'https://schema.org', '@graph': graph };
}
