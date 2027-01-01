import { useProfecoPublication } from '@/data/profeco-publication';
import historical from '@/data/prices/profeco-observations.json';

const labels: Record<string, string> = {
  'cj-vinegar-1l': 'Vinagre blanco de caña',
  'soya-texturizada-granel-1kg': 'Soya texturizada sin sabor',
  'garbanzo-verde-valle-500g': 'Garbanzo',
  'frijol-pinto-verde-valle-900g': 'Frijol pinto',
};

export default function ProfecoObservations() {
  const { publication, notice } = useProfecoPublication();
  const observations = publication ?? historical;
  const dates = observations.rows.map(row => row.observedDate).sort();
  return (
    <section id="observaciones-profeco" aria-labelledby="profeco-observations-heading" className="mb-16 space-y-4 scroll-mt-24">
      <h2 id="profeco-observations-heading" className="text-2xl font-bold text-foreground">Observaciones históricas de Profeco en CDMX</h2>
      {notice && <p className="font-semibold text-foreground">{notice}</p>}
      <p className="text-muted-foreground">{publication ? 'Publicación verificada' : 'Selección histórica inicial'} de {observations.rows.length} registros de cuatro productos. Son precios al menudeo captados del {dates[0]} al {dates[dates.length - 1]}, no ofertas vigentes ni una búsqueda exhaustiva del menor precio. Confirma disponibilidad y precio en el establecimiento. Los importes no sustituyen los estimados de despensa.</p>
      <p className="text-sm text-muted-foreground">Moneda interpretada como pesos mexicanos según las publicaciones del programa QQP; el diccionario del archivo no contiene un campo de moneda. <a className="underline" href="https://www.gob.mx/profeco/prensa/quien-es-quien-en-los-precios-del-frijol-negro-y-el-arroz?idiom=es-MX">Referencia oficial en pesos</a>.</p>
      {Object.entries(labels).map(([id, label]) => (
        <div key={id} className="rounded-lg border bg-card p-4 space-y-3">
          <h3 className="font-semibold text-lg">{label}</h3>
          <ul className="space-y-3">
            {observations.rows.filter(row => row.identity === id).map(row => (
              <li key={row.recordNumber} className="border-t pt-3 text-sm">
                <p className="font-semibold">${row.price.toFixed(2)} MXN · {row.amount} {row.unit} · ${(row.price * 1000 / row.amount).toFixed(2)} MXN/{row.unit === 'g' ? 'kg' : 'L'}</p>
                <p>{row.brand === 'S/M' ? 'Sin marca registrada' : row.brand} · {row.presentation}</p>
                <p>{row.store} · {row.borough}</p>
                <p className="text-muted-foreground">{row.address}</p>
                <p className="text-muted-foreground">Captura: {row.observedDate} · Registro CSV {row.recordNumber}</p>
              </li>
            ))}
          </ul>
        </div>
      ))}
      <p className="text-sm break-words"><a className="underline" href={observations.sourceUrl}>Archivo oficial Profeco QQP</a> · Miembro {observations.member} · <a className="underline" href={publication ? `https://github.com/IzignaMx/nutrichilango/actions/runs/${publication.evidenceRun}` : 'https://github.com/IzignaMx/nutrichilango/actions/runs/46228401086'}>Auditoría de origen</a></p>
    </section>
  );
}
