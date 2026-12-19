import unittest

from validador import cpf_valido, dv_renavam, placa_valida, renavam_valido, validar


class TestPlaca(unittest.TestCase):
    def test_validas(self):
        for p in ("ABC1234", "BRA2E23", "abc-1234"):
            self.assertTrue(placa_valida(p), p)

    def test_invalidas(self):
        for p in ("AB12345", "ABCD123", "1234567", "", None):
            self.assertFalse(placa_valida(p), p)


class TestCpf(unittest.TestCase):
    def test_valido(self):
        self.assertTrue(cpf_valido("529.982.247-25"))

    def test_invalidos(self):
        for c in ("529.982.247-24", "111.111.111-11", "123", ""):
            self.assertFalse(cpf_valido(c), c)


class TestRenavam(unittest.TestCase):
    def test_valido(self):
        base = "1234567890"
        self.assertTrue(renavam_valido(base + str(dv_renavam(base))))

    def test_invalidos(self):
        base = "1234567890"
        errado = (dv_renavam(base) + 1) % 10
        self.assertFalse(renavam_valido(base + str(errado)))
        self.assertFalse(renavam_valido("00000000000"))
        self.assertFalse(renavam_valido("123"))


class TestValidar(unittest.TestCase):
    def test_resposta(self):
        r = validar({"placa": "XXX", "cpf": "529.982.247-25", "outro": "ignorado"})
        self.assertFalse(r["placa"]["ok"])
        self.assertTrue(r["cpf"]["ok"])
        self.assertNotIn("outro", r)


if __name__ == "__main__":
    unittest.main()
