import { describe, expect, it } from 'vitest';
import { dishesData } from './index';
import { matchesDishSearch } from './search';

const ids = (query: string) => dishesData.filter(dish => matchesDishSearch(dish, query)).map(dish => dish.id);
describe('Búsqueda local de recetas', () => {
  it('busca palabras completas sin acentos, mayúsculas ni puntuación', () => {
    expect(ids('  ALBONDIGAS!  ')).toEqual(['albondigas-soya']);
    expect(ids('lasana tofu')).toEqual(['lasana-carne']);
    expect(ids('')).toHaveLength(dishesData.length);
    expect(ids('zzzz')).toEqual([]);
  });
  it('reconoce sinónimos léxicos sin sustituir identidades de ingredientes', () => {
    expect(ids('soja texturizada')).toEqual(ids('soya texturizada'));
    expect(ids('yaca')).toEqual(ids('jackfruit'));
    expect(ids('nuez de la india')).toEqual(ids('anacardo'));
    expect(ids('tofu texturizada')).not.toContain('lasana-carne');
    expect(ids('tofu')).toContain('lasana-carne');
  });
  it('intersecta todos los términos y encuentra ingredientes secundarios', () => {
    expect(ids('albondigas jitomate')).toEqual(['albondigas-soya']);
    expect(ids('tacos yaca')).toContain('barbacoa-tacos');
    expect(ids('tacos yaca')).not.toContain('carnitas-tacos');
  });
});
