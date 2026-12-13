# -*- coding: utf-8 -*-
"""Latin transliteration of Persian (as in the course lists) -> pointed Hebrew transliteration.

Conventions (pronunciation guide, not Persian spelling):
  vowels   a ַ   ā ָא   e ֶ (word-final ֶה)   i ִי   o וֹ   u וּ   ey ֵי   ow וֹ
  word-initial vowels sit on א:  a אַ  ā אָ  e אֶ  i אִי  o אוֹ  u אוּ
  consonants  b בּ  p פּ  t ת  j ג׳  ch צ׳  h ה  kh ח׳  d ד  z ז  zh ז׳  r ר  s ס  sh שׁ
              q/gh ק  f פ  k כּ  g ג  l ל  m מ  n נ  v ו  y י  ‘ (ع) ע  ’ (ء) א
  shva on a consonant inside a cluster; final forms ם ן ף ץ׳ ךּ; doubled consonants written once.
  ezafe: "-e" -> segol on the previous consonant, "-ye" -> ־יֶ ; other hyphens -> maqaf ־
"""
import re

PATAH, QAMATS, SEGOL, HIRIQ, HOLAM, TSERE, SHVA, DAGESH = 'ַ', 'ָ', 'ֶ', 'ִ', 'ֹ', 'ֵ', 'ְ', 'ּ'
GERESH, MAQAF = '׳', '־'
SHIN = 'שׁ'
CONS = {'b': 'ב' + DAGESH, 'p': 'פ' + DAGESH, 't': 'ת', 'j': 'ג' + GERESH, 'ch': 'צ' + GERESH, 'h': 'ה', 'kh': 'ח' + GERESH,
        'd': 'ד', 'z': 'ז', 'zh': 'ז' + GERESH, 'r': 'ר', 's': 'ס', 'sh': SHIN, 'q': 'ק', 'gh': 'ק', 'f': 'פ',
        'k': 'כ' + DAGESH, 'g': 'ג', 'l': 'ל', 'm': 'מ', 'n': 'נ', 'v': 'ו', 'w': 'ו', 'y': 'י', '‘': 'ע', '’': 'א'}
FINAL = {'מ': 'ם', 'נ': 'ן', 'פ': 'ף', 'צ': 'ץ', 'כ': 'ך'}
VOWELS = {'a', 'ā', 'e', 'i', 'o', 'u'}
DIGRAPHS = ('kh', 'sh', 'ch', 'zh', 'gh')

def tokenize(seg):
    """'kheyābān' -> [('C','kh'),('V','ey'),('C','y')...]: consonants, vowels and diphthongs ey/ow."""
    out, i = [], 0
    while i < len(seg):
        two = seg[i:i + 2]
        if two in DIGRAPHS:
            out.append(('C', two)); i += 2; continue
        c = seg[i]
        if c in VOWELS:
            nxt, after = seg[i + 1:i + 2], seg[i + 2:i + 3]
            # ey / ow are diphthongs when the glide is not the onset of the next syllable
            if c == 'e' and nxt == 'y' and after not in VOWELS:
                out.append(('V', 'ey')); i += 2; continue
            if c == 'o' and nxt == 'w' and after not in VOWELS:
                out.append(('V', 'ow')); i += 2; continue
            out.append(('V', c)); i += 1; continue
        if c in CONS:
            if out and out[-1] == ('C', c):     # doubled consonant: write once
                i += 1; continue
            out.append(('C', c)); i += 1; continue
        i += 1                                  # ignore anything else
    return out

def letter(cons, final):
    base = CONS[cons]
    if final and base[0] in FINAL:
        f = FINAL[base[0]]
        return f + (DAGESH if cons == 'k' else '') + (GERESH if base.endswith(GERESH) else '')
    return base

def vowel_text(v, word_final):
    return {'a': PATAH + ('ה' if word_final else ''), 'ā': QAMATS + 'א', 'e': SEGOL + ('ה' if word_final else ''),
            'i': HIRIQ + 'י', 'o': HOLAM if not word_final else 'וֹ', 'u': 'וּ', 'ey': TSERE + 'י', 'ow': 'וֹ'}[v]

def with_point(letter_str, point):
    """Put a point under/over the base letter, before any geresh."""
    if letter_str.endswith(GERESH):
        return letter_str[:-1] + point + GERESH
    return letter_str + point

def segment(seg, ezafe_e=False):
    toks = tokenize(seg)
    out = []
    for k, (kind, val) in enumerate(toks):
        last = k == len(toks) - 1
        nxt = toks[k + 1] if not last else None
        if kind == 'C':
            if nxt and nxt[0] == 'V':
                continue                         # the vowel token writes this consonant
            if last:
                lt = letter(val, final=not ezafe_e)
                out.append(with_point(lt, SEGOL) if ezafe_e else lt)
            else:
                out.append(with_point(letter(val, False), SHVA))
        else:
            prev = toks[k - 1] if k else None
            vt = vowel_text(val, last and not ezafe_e)
            if prev and prev[0] == 'C':
                lt = letter(prev[1], False)
                if val in ('u', 'ow', 'o'):
                    # o is written with vav + holam everywhere: a bare holam dot vanishes next to a geresh (ח׳)
                    out.append(lt + ('וֹ' if val == 'o' else vt))
                else:
                    out.append(with_point(lt, vt[0]) + vt[1:])
            else:                                # vowel with no consonant before it: carried by alef
                carrier = {'a': 'א' + PATAH, 'ā': 'א' + QAMATS, 'e': 'א' + SEGOL, 'i': 'א' + HIRIQ + 'י',
                           'o': 'אוֹ', 'u': 'אוּ', 'ey': 'א' + TSERE + 'י', 'ow': 'אוֹ'}[val]
                if val == 'e' and last: carrier += 'ה'
                out.append(carrier)
    return ''.join(out)

def word(w):
    """One space-free chunk; hyphens mark ezafe, the connective -o- or a compound."""
    lead, trail = w.startswith('-'), w.endswith('-') and len(w) > 1
    parts = [p for p in w.strip('-').split('-')]
    res = []
    for i, p in enumerate(parts):
        nxt = parts[i + 1] if i + 1 < len(parts) else None
        if p == 'e' and res:                     # ezafe after a consonant: already added as segol
            continue
        if p == 'ye' and res:
            res.append(MAQAF + 'י' + SEGOL); continue
        if p == 'o' and res:
            res.append(MAQAF + 'וֹ'); continue
        piece = 'וֹ' if p == 'o' else segment(p, ezafe_e=(nxt == 'e'))   # bare "o" = the connective و
        res.append(piece if not res else MAQAF + piece)
    out = ''.join(res)
    return (MAQAF if lead else '') + out + (MAQAF if trail else '')

TOKEN = re.compile(r"(\s+|/|\(|\)|\?|\.\.\.|…|\bX\b|\[|\])")
def to_hebrew(tr):
    out = []
    for part in TOKEN.split(tr):
        if not part:
            continue
        if TOKEN.fullmatch(part):
            out.append(part)
        else:
            out.append(word(part.lower()))
    return ''.join(out)

if __name__ == '__main__':
    import sys
    sys.stdout.reconfigure(encoding='utf-8')
    for t in sys.argv[1:] or ['mādar', 'dāneshgāh', 'kheyābān', 'hafte-ye āyande', 'otāq-e khāb', 'jom‘e', 'goft-o-gu', 'kuchak']:
        print(t, '->', to_hebrew(t))
