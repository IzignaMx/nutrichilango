import importlib.util
import json
import tempfile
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
        for today, age, expected in [(date(2026, 12, 14), 44, "within-review-window"),
                                     (date(2026, 12, 15), 45, "review-stale"),
                                     (date(2026, 12, 28), 58, "review-stale")]:
            with self.subTest(today=today), patch.object(audit, "request", side_effect=[METADATA.encode(), dictionary, headers]):
                result = audit.collect(today)
                self.assertEqual(result["status"], "metadata-verified")
                self.assertEqual(result["coverageStatus"], expected)
                self.assertFalse(result["publicationEligible"])
                self.assertEqual(result["pricesValidated"], 0)
                summary = audit.source_summary(result)
                for text in ("2026-10-31", "2026-11-25", f"{age} días", "45 días", "No se modificó el catálogo"):
                    self.assertIn(text, summary)
                self.assertNotIn("Error operativo", summary)
                self.assertEqual("Fuente desactualizada" in summary, expected == "review-stale")
                if expected == "review-stale":
                    self.assertIn("Precio actual no disponible", summary)

    def test_operational_error_does_not_claim_stale_coverage(self):
        with tempfile.TemporaryDirectory() as tmp:
            report, summary = Path(tmp) / "report.json", Path(tmp) / "summary.md"
            with patch.dict(audit.os.environ, GITHUB_STEP_SUMMARY=str(summary)), \
                    patch.object(audit, "request", side_effect=TimeoutError), patch("builtins.print"):
                self.assertEqual(audit.main(report), 1)
            source = json.loads(report.read_text())["sources"][0]
            self.assertEqual(source["status"], "unavailable")
            self.assertNotIn("coverageStatus", source)
            self.assertFalse(source["publicationEligible"])
            message = summary.read_text()
            self.assertIn("Error operativo", message)
            self.assertIn("No se verificaron metadatos", message)
            self.assertIn("Precio actual no disponible", message)
            self.assertNotIn("Fuente desactualizada", message)


if __name__ == "__main__":
    unittest.main()
