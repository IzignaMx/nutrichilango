import { describe, expect, it } from 'vitest';
import { dishesData } from './index';
import { preparationEvidence, matchesPreparationEvidence } from './preparationEvidence';

const dish = (id: string) => dishesData.find(d => d.id === id)!.veganVersion;
describe('Clasificación por evidencia de instrucciones', () => {
  it('identifica horno y licuadora sin confundir polvo para hornear, alternativa o guarnición', () => {
    expect(preparationEvidence(dish('pizza')).equipment).toEqual(expect.arrayContaining(['oven', 'blender']));
    expect(preparationEvidence(dish('hamburguesa')).equipment).not.toContain('oven');
    expect(preparationEvidence(dish('milanesa-pollo')).equipment).not.toContain('oven');
    expect(preparationEvidence(dish('chiles-rellenos-soya')).equipment).not.toContain('oven');
    expect(preparationEvidence(dish('pozole')).equipment).toContain('pressure');
    expect(preparationEvidence(dish('tamales')).equipment).toContain('steamer');
  });
  it('distingue técnicas múltiples y no confunde sofrito con fritura', () => {
    expect(preparationEvidence(dish('tinga-soya')).techniques).toEqual(expect.arrayContaining(['sauteed', 'blended']));
    expect(preparationEvidence(dish('tinga-soya')).techniques).not.toContain('fried');
    expect(preparationEvidence(dish('crema-acida-tradicional')).techniques).toContain('fermented');
    expect(preparationEvidence(dish('flautas-soya')).techniques).toContain('fried');
  });
  it('intersecta exclusiones de equipo y técnica sin inventar equivalencias', () => {
    expect(matchesPreparationEvidence(dish('tinga-soya'), ['oven'], 'sauteed')).toBe(true);
    expect(matchesPreparationEvidence(dish('tinga-soya'), ['oven', 'blender'], 'sauteed')).toBe(false);
    expect(matchesPreparationEvidence(dish('pizza'), [], 'baked')).toBe(true);
    expect(matchesPreparationEvidence(dish('pizza'), ['oven'], 'baked')).toBe(false);
    expect(dishesData.every(d => matchesPreparationEvidence(d.veganVersion, [], 'all'))).toBe(true);
  });
});
