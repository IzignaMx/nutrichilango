import { recipeCostEvidence } from '@/data/prices/recipeCostEvidence';
import type { Recipe } from '@/data/types';

const money = (value: number) => '$' + new Intl.NumberFormat('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value) + ' MXN';

export default function RecipeCostSources({ recipe }: { recipe: Recipe }) {
  const result = recipeCostEvidence(recipe);
  if (!result) return null;
  return <section className="rounded-lg border p-4 space-y-3" aria-label="Costos con referencias consultadas">
    <h3 className="font-semibold text-lg">Costos con referencias consultadas</h3>
    <p className="text-sm text-muted-foreground">{result.matched} de {result.rows.length} ingredientes con referencia directa. La primera selección usa el menor costo unitario observado por ingrediente, no el mínimo de todo el mercado. Precios sin envío y sujetos a código postal, vigencia y existencias.</p>
    <ul className="space-y-3">
      {result.rows.map(({ ingredient, offer, proportionalCost }, index) => <li key={index} className="border-b pb-2">
        <p className="font-medium">{ingredient.name}: {ingredient.amount} {ingredient.unit}</p>
        {offer && proportionalCost !== null ? <>
          <p className="text-sm">{offer.name}: {money(offer.priceMXN)} por {offer.amount} {offer.unit} · cantidad usada: {money(proportionalCost)}</p>
          <a href={offer.url} target="_blank" rel="noopener noreferrer" className="text-sm underline text-primary">{offer.source}: ficha consultada el {offer.consultedOn}</a>
        </> : <p className="text-sm text-muted-foreground">Sin referencia comparable.</p>}
      </li>)}
    </ul>
    <p className="font-semibold">{result.complete ? 'Subtotal de los ingredientes indicados' : 'Subtotal parcial de ingredientes documentados'}: {money(result.subtotal)}</p>
    <p className="text-sm">{result.complete ? 'Desembolso si compras todos estos paquetes desde cero' : 'Desembolso parcial por paquetes documentados'}: {money(result.basketCost)}</p>
    {result.lowerOutlay && <section className="border-t pt-3 space-y-3" aria-label="Alternativa de menor desembolso">
      <h4 className="font-semibold">Otra selección de paquetes con menor desembolso</h4>
      <p className="text-sm text-muted-foreground">Se eligen paquetes suficientes por ingrediente según su costo de compra. No es una optimización de todo el mercado ni combina tamaños de paquetes.</p>
      <ul className="space-y-2">
        {result.lowerOutlay.purchases.map(({ offer, packages }) => <li key={offer.id}>
          <p className="font-medium">{offer.name}: {packages} × {offer.amount} {offer.unit} · {money(packages * offer.priceMXN)}</p>
          <a href={offer.url} target="_blank" rel="noopener noreferrer" className="text-sm underline text-primary">{offer.source}: ficha consultada el {offer.consultedOn}</a>
        </li>)}
      </ul>
      <p className="font-semibold">{result.complete ? 'Desembolso alternativo' : 'Desembolso parcial alternativo'}: {money(result.lowerOutlay.basketCost)}</p>
      <p className="text-sm">{result.complete ? 'Costo proporcional alternativo' : 'Costo proporcional parcial alternativo'}: {money(result.lowerOutlay.subtotal)}</p>
    </section>}
    <p className="text-xs text-muted-foreground">Estimación, no cotización. No incluye energía, tiempo, envío, agua adicional del remojo ni pérdidas. El rendimiento final no se ha medido; no se presenta como costo por unidad de producto terminado ni como comparación directa con una presentación comercial.</p>
  </section>;
}
