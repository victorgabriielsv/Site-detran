#!/usr/bin/env python3
"""Validação de placa, RENAVAM e CPF.

Uso: lê um JSON do stdin (ex.: {"placa": "BRA2E23", "cpf": "529.982.247-25"})
e escreve um JSON no stdout com {"campo": {"ok": bool, "msg": str}}.
"""
import json
import re
import sys


def _apenas_alfanumerico(valor):
    return re.sub(r"[^0-9A-Za-z]", "", str(valor or "")).upper()


def _apenas_digitos(valor):
    return re.sub(r"\D", "", str(valor or ""))


def placa_valida(valor):
    """Aceita o padrão antigo (ABC1234) e o Mercosul (ABC1D23)."""
    p = _apenas_alfanumerico(valor)
    return bool(re.fullmatch(r"[A-Z]{3}[0-9]{4}", p) or re.fullmatch(r"[A-Z]{3}[0-9][A-Z][0-9]{2}", p))


def dv_renavam(base10):
    """Dígito verificador a partir dos 10 primeiros dígitos."""
    soma = sum(int(d) * p for d, p in zip(base10, (3, 2, 9, 8, 7, 6, 5, 4, 3, 2)))
    dv = (soma * 10) % 11
    return 0 if dv == 10 else dv


def renavam_valido(valor):
    r = _apenas_digitos(valor)
    if len(r) != 11 or len(set(r)) == 1:
        return False
    return int(r[10]) == dv_renavam(r[:10])


def cpf_valido(valor):
    c = _apenas_digitos(valor)
    if len(c) != 11 or len(set(c)) == 1:
        return False
    for n in (9, 10):
        soma = sum(int(d) * p for d, p in zip(c[:n], range(n + 1, 1, -1)))
        if int(c[n]) != (soma * 10) % 11 % 10:
            return False
    return True


VERIFICACOES = {
    "placa": (placa_valida, "Placa inválida. Use o formato ABC1234 ou ABC1D23."),
    "renavam": (renavam_valido, "RENAVAM inválido. Confira os 11 dígitos no CRLV."),
    "cpf": (cpf_valido, "CPF inválido. Confira os números digitados."),
}


def validar(dados):
    resposta = {}
    for campo, (funcao, mensagem) in VERIFICACOES.items():
        if campo in dados:
            ok = funcao(dados[campo])
            resposta[campo] = {"ok": ok, "msg": "" if ok else mensagem}
    return resposta


if __name__ == "__main__":
    try:
        entrada = json.load(sys.stdin)
        if not isinstance(entrada, dict):
            raise ValueError("entrada deve ser um objeto JSON")
    except ValueError as erro:
        print(json.dumps({"erro": str(erro)}), file=sys.stderr)
        sys.exit(1)
    print(json.dumps(validar(entrada), ensure_ascii=False))
