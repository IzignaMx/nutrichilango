import importlib.util
import unittest
from unittest.mock import patch
from datetime import date
from pathlib import Path

spec = importlib.util.spec_from_file_location("audit", Path(__file__).with_name("audit-price-sources.py"))
audit = importlib.util.module_from_spec(spec)
spec.loader.exec_module(audit)
TODAY = date(2026, 11, 27)
METADATA = """Metadato,Descripción
Autor,Procuraduría Federal del Consumidor (Profeco)
Cobertura temporal,2015-01-01 a 2026-10-31
Última modificación,25/11/2026 00:00
Temporalidad de actualización,Mensual
"""


class AuditTest(unittest.TestCase):
    def test_source_date_not_execution_date_and_latin1(self):
        result = audit.parse_metadata(METADATA.encode("cp1252"), TODAY)
        self.assertEqual(result["coverageEnd"], "2026-10-31")
        self.assertEqual(result["coverageAgeDays"], 27)

    def test_invalid_metadata(self):
        for value in ["<html>error</html>", METADATA.replace("2026-10-31", "2026-12-31"),
                      METADATA + "Autor,Duplicate\n", METADATA.replace("Profeco", "Other")]:
            with self.subTest(value=value), self.assertRaises(ValueError):
                audit.parse_metadata(value.encode(), TODAY)

    def test_dictionary_diagnostics_preserve_only_price_and_date_descriptions(self):
        prefix = "Variable,Tipo de dato,Nombre corto,Descripción\n"
        rows = "".join(f"{field},texto,corto,desc\n" for field in sorted(audit.REQUIRED))
        result = audit.dictionary_diagnostics((prefix + rows).encode())
        self.assertEqual(set(result), {"precio", "fecha_registro"})
        self.assertEqual(result["precio"], {"type": "texto", "description": "desc"})

    def test_dictionary_requires_identity(self):
        prefix = "Variable,Tipo de dato,Nombre corto,Descripción\n"
        rows = "".join(f"{field},texto,corto,desc\n" for field in sorted(audit.REQUIRED))
        self.assertEqual(set(audit.parse_dictionary((prefix + rows).encode())), audit.REQUIRED)
        with self.assertRaises(ValueError):
            audit.parse_dictionary((prefix + rows.replace("direccion,texto,corto,desc\n", "")).encode())

    def test_dictionary_rejects_incomplete_or_extra_columns(self):
        prefix = "Variable,Tipo de dato,Nombre corto,Descripción\n"
        rows = "".join(f"{field},texto,corto,desc\n" for field in sorted(audit.REQUIRED))
        for invalid in [
            rows.replace("precio,texto,corto,desc", "precio,texto,corto"),
            rows.replace("precio,texto,corto,desc", "precio,texto,corto,desc,unexpected"),
            rows.replace("precio,texto,corto,desc", "precio,,corto,desc"),
            rows.replace("precio,texto,corto,desc", "precio,texto,corto,"),
        ]:
            with self.subTest(invalid=invalid), self.assertRaises(ValueError):
                audit.parse_dictionary((prefix + invalid).encode())

    def test_monthly_coverage_review_does_not_enable_publication(self):
        dictionary = ("Variable,Tipo de dato,Nombre corto,Descripción\n" +
                      "".join(f"{field},texto,corto,desc\n" for field in sorted(audit.REQUIRED))).encode()
        headers = {"Content-Length": "100", "Content-Type": "application/vnd.rar"}
        for today, expected in [(date(2026, 12, 14), "within-review-window"),
                                (date(2026, 12, 15), "review-stale")]:
            with self.subTest(today=today), patch.object(audit, "request", side_effect=[METADATA.encode(), dictionary, headers]):
                result = audit.collect(today)
                self.assertEqual(result["coverageStatus"], expected)
                self.assertFalse(result["publicationEligible"])
                self.assertEqual(result["pricesValidated"], 0)
                self.assertIn("45 días", audit.source_summary(result))
                self.assertIn("No se modificó el catálogo", audit.source_summary(result))
        self.assertIn("No se verificaron metadatos", audit.source_summary({"status": "unavailable"}))


if __name__ == "__main__":
    unittest.main()
