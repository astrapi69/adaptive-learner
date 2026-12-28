"""Which sentences are statements about the learner's data, in 11 languages (#3830).

The detector of ``privacy_statements.py``: the word classes per language,
the sentence splitter and the allowlist key. Kept apart from the check so the
lexicon can grow by language without the check growing with it. Stdlib only.
"""

from __future__ import annotations

import re
from collections.abc import Iterator
from dataclasses import dataclass

# --- what counts as a statement -------------------------------------------------
#
# The same four word classes in every language, so a count means the same
# thing in each (gate contract point 5):
#
# * MOVE alone makes a sentence a statement: sending, transmitting,
#   transferring, uploading, a server, a third party;
# * STAY (stays, remains, leaves) and STORE (stores, saves) count only
#   together with a PLACE (device, browser, computer, locally): "stays in
#   your browser", "stored on this device". Alone they are everywhere: the
#   app saves lessons, and in several languages "save" and "store" are one
#   verb (speichern, enregistrer, 保存, 저장).
#
# Left out on purpose, as false friends: sharing (a lesson link is a
# feature), Greek αποστολή (also "mission", a page of the app), Turkish
# yüklemek and aktarmak alone (also "load" and "import"), Portuguese
# carregado alone ("loaded"), Korean 내보내기 ("export", not "send").


@dataclass(frozen=True)
class Lexicon:
    """The words that make a sentence a statement about data, in one language."""

    move: re.Pattern[str]
    stay: re.Pattern[str]
    store: re.Pattern[str]
    place: re.Pattern[str]


def _lex(move: str, stay: str, store: str, place: str) -> Lexicon:
    def compiled(pattern: str) -> re.Pattern[str]:
        return re.compile(pattern, re.IGNORECASE)

    return Lexicon(compiled(move), compiled(stay), compiled(store), compiled(place))


LEXICONS: dict[str, Lexicon] = {
    "en": _lex(
        r"\b(?:send|sends|sent|sending|upload\w*|transmi\w*|transfer\w*|third[- ]part(?:y|ies)"
        r"|servers?)\b",
        r"\b(?:stays?|remains?|kept|leaves?|leaving)\b",
        r"\b(?:stored?|stores|storing|saved?|saves|saving)\b",
        r"\b(?:device|browser|computer|locally)\b",
    ),
    "de": _lex(
        r"\b(?:send\w*|gesendet|verschickt|schickt|geschickt|übermittel\w*|überträgt"
        r"|übertragen\w*|hochgeladen"
        r"|hochzuladen|hochladen|lädt\s+\S+\s+hoch|server\w*|(?-i:Dritte[n]?)"
        r"|drittanbieter\w*)\b",
        r"\b(?:bleib\w*|verbleib\w*|verlässt|verlassen)\b",
        r"\b(?:gespeichert\w*|speicher\w*)\b",
        r"\b(?:gerät\w*|browser\w*|rechner\w*|computer\w*|lokal\w*)\b",
    ),
    "es": _lex(
        r"\b(?:envi\w+|enví\w+|sub(?:e|en|ido|ida|idos|idas|ir)\s+(?:a|al)\b|transmi\w*"
        r"|transfier\w*|transferi\w*|servidor\w*|terceros)\b",
        r"\b(?:permanec\w*|qued\w*|sale|salen|salir)\b",
        r"\b(?:almacena\w*|guarda\w*)\b",
        r"\b(?:dispositivo\w*|navegador\w*|equipo|ordenador\w*|localmente)\b",
    ),
    "fr": _lex(
        r"\b(?:envo\w+|transmi\w*|transf[eè]r\w*|télévers\w*|serveur\w*|tiers)\b",
        r"\b(?:rest\w*|demeur\w*|quitt\w*)\b",
        r"\b(?:stock\w*|enregistr\w*)\b",
        r"\b(?:appareil\w*|navigateur\w*|ordinateur\w*|localement)\b",
    ),
    "pt": _lex(
        r"\b(?:envi\w+|upload\w*|carregad\w*\s+para|transmi\w*|transfer\w*|servidor\w*"
        r"|terceiros)\b",
        r"\b(?:permanec\w*|fica\w*|ficam|sai|saem|sair)\b",
        r"\b(?:armazena\w*|guarda\w*)\b",
        r"\b(?:dispositivo\w*|navegador\w*|browser\w*|computador\w*|localmente)\b",
    ),
    "el": _lex(
        r"(?:αποστ[εέ]λλ\w*|στ[εέ]λν\w*|στάλ\w*|εστάλ\w*|ανεβ[αά]ζ\w*|ανέβ[αά]ζ\w*"
        r"|μεταδ[ιί]δ\w*|μεταβιβ\w*|μεταφ[εέ]ρ\w*|διακομιστ\w*|server|τρίτ(?:α|ους|ων)\s+μέρ\w*)",
        r"(?:παραμ[εέ]ν\w*|\bμ[εέ]ν(?:ει|ουν)\b|φε[υύ]γ\w*|εγκαταλε[ιί]π\w*)",
        r"(?:αποθηκε[υύ]\w*|αποθήκευ\w*)",
        r"(?:συσκευ\w*|περιήγησ\w*|browser|υπολογιστ\w*|τοπικ\w*)",
    ),
    "tr": _lex(
        r"(?:gönder\w*|karşıya\s+yükle\w*|\bilet(?!işim)\w*|(?<!içe\s)(?<!dışa\s)aktarıl\w*"
        r"|sunucu\w*|üçüncü\s+taraf\w*)",
        r"(?:\bkal(?:ır|ırlar|maz|maya)\b|ayrıl\w*|çıkmaz)",
        r"(?:sakla\w*|depola\w*|kaydedil\w*|kaydeder)",
        r"(?:cihaz\w*|tarayıcı\w*|bilgisayar\w*|yerel\w*)",
    ),
    "ja": _lex(
        r"(?:送信|送ら|送る|送り|アップロード|転送|伝送|サーバー|サーバ|第三者)",
        r"(?:留ま|とどま|残り|残る|残ります|出ません|出ない|離れ)",
        r"(?:保存|格納)",
        r"(?:端末|デバイス|ブラウザ|コンピュータ|ローカル)",
    ),
    "hi": _lex(
        r"(?:भेज|अपलोड|प्रेषित|स्थानांतर|ट्रांसफ़र|ट्रांसफर|सर्वर|तृतीय\s*पक्ष|तीसरे\s*पक्ष)",
        r"(?:रहत|रहेग|रहते|रहता|छोड़त|छोड़ते)",
        r"(?:संग्रहीत|सहेज)",
        r"(?:डिवाइस|ब्राउज़र|ब्राउजर|कंप्यूटर|स्थानीय)",
    ),
    "id": _lex(
        r"\b(?:kirim\w*|dikirim\w*|mengirim\w*|unggah\w*|diunggah|mengunggah|transmisi\w*"
        r"|ditransmisikan|transfer\w*|ditransfer|server|pihak\s+ketiga)\b",
        r"\b(?:tetap|tinggal|meninggalkan|keluar)\b",
        r"\b(?:disimpan|menyimpan|simpan)\b",
        r"\b(?:perangkat|peramban|browser|komputer|lokal)\b",
    ),
    "ko": _lex(
        r"(?:전송|송신|(?<!내)보내|업로드|전달|서버|제3자)",
        r"(?:남아|남습|머무|벗어나|떠나)",
        r"(?:저장)",
        r"(?:기기|장치|브라우저|컴퓨터|로컬)",
    ),
}

# A sentence that names personal data or the IP address is a statement about
# the learner's data whatever its verb: "the exported file contains no
# personal data", "the provider receives your IP address".
PERSONAL: dict[str, re.Pattern[str]] = {
    lang: re.compile(pattern, re.IGNORECASE)
    for lang, pattern in {
        "en": r"\bpersonal\s+(?:data|information)\b|\bIP\s+address",
        "de": r"\bpersönliche\w*\s+Daten\b|\bpersonenbezogen\w*|\bIP-Adresse",
        "es": r"\bdatos\s+personales\b|\bdirecci(?:ón|ones)\s+IP\b",
        "fr": r"\bdonnées\s+personnelles\b|\badresses?\s+IP\b",
        "pt": r"\bdados\s+pessoais\b|\bendereços?\s+IP\b",
        "el": r"προσωπικ\w*\s+δεδομέν\w*|διεύθυνση\s+IP",
        "tr": r"\bkişisel\s+(?:veri|bilgi)\w*|\bIP\s+adres\w*",
        "ja": r"個人情報|個人データ|IPアドレス",
        "hi": r"(?:व्यक्तिगत|निजी)\s+(?:डेटा|जानकारी)|(?:आईपी|IP)\s+पता",
        "id": r"\bdata\s+pribadi\b|\balamat\s+IP\b",
        "ko": r"개인\s*(?:정보|데이터)|IP\s*주소",
    }.items()
}

# --- sentences ------------------------------------------------------------------

_FENCE = re.compile(r"^[ \t]*(```|~~~).*?^[ \t]*\1[^\n]*$", re.M | re.S)
_COMMENT = re.compile(r"<!--.*?-->", re.S)
_INLINE_CODE = re.compile(r"`[^`\n]*`")
_SENTENCE_END = re.compile(r"(?<=[.!?;])\s+(?=\S)|(?<=[。！？।])|\n[ \t]*\n")
_LINK = re.compile(r"!?\[([^\]]*)\]\([^)]*\)")
_MARKUP = re.compile(r"(?:\*\*|__|(?<!\w)[*_](?=\S)|(?<=\S)[*_](?!\w)|^\s*(?:#+|[-*+]|\d+\.|>)\s+)")
_TABLE_PIPE = re.compile(r"\s*\|\s*")
_ATTR = re.compile(r"\{[#.][^}]*\}")


def _blank(match: re.Match[str]) -> str:
    return re.sub(r"[^\n]", " ", match.group(0))


def markdown_prose(text: str) -> str:
    """``text`` with fenced code, HTML comments and inline code blanked, line breaks kept."""
    for pattern in (_FENCE, _COMMENT, _INLINE_CODE):
        text = pattern.sub(_blank, text)
    return text


def normalize(sentence: str) -> str:
    """The allowlist key of a sentence: wording only, not wrapping or markup."""
    text = _LINK.sub(r"\1", sentence)
    text = _ATTR.sub(" ", text)
    text = "\n".join(_MARKUP.sub("", line) for line in text.splitlines())
    text = _TABLE_PIPE.sub(" | ", text)
    return " ".join(text.split()).strip(" |")


def split_sentences(text: str) -> Iterator[tuple[int, str]]:
    """``(line, sentence)`` for every sentence of ``text``, line counted from 1."""
    start = 0
    for match in _SENTENCE_END.finditer(text):
        piece = text[start : match.start()]
        if piece.strip():
            offset = start + len(piece) - len(piece.lstrip())
            yield text.count("\n", 0, offset) + 1, piece
        start = match.end()
    piece = text[start:]
    if piece.strip():
        offset = start + len(piece) - len(piece.lstrip())
        yield text.count("\n", 0, offset) + 1, piece


def is_statement(sentence: str, lang: str) -> bool:
    """True when ``sentence`` says something about data leaving or staying, in ``lang``."""
    lexicon = LEXICONS[lang]
    if lexicon.move.search(sentence) or PERSONAL[lang].search(sentence):
        return True
    anchored = lexicon.stay.search(sentence) or lexicon.store.search(sentence)
    return bool(anchored and lexicon.place.search(sentence))
