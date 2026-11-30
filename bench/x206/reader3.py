#!/usr/bin/env python3
"""Independent from-prose reader for SYLLOGE (X206) messages.

Implements the decode ENTIRELY from the printed key prose of a SYLLOGE message
(plus the fixed wire shape: spec line / G line / spec line / exception rows).
Imports nothing from the TypeScript sources. Used to check that the wire is
unambiguous to a reader that knows only the convention.

Usage: reader3.py <message-file> <source-file>  -> prints OK/MISMATCH
"""
import sys, re, math
from decimal import Decimal
from datetime import datetime, timedelta, timezone

def fail(msg):
    print('MISMATCH:', msg); sys.exit(1)

msg = open(sys.argv[1], 'rb').read().decode('utf-8')
src = open(sys.argv[2], 'rb').read().decode('utf-8')
tail = msg.endswith('\n')
body = msg[:-1] if tail else msg
lines = body.split('\n')
if len(lines) < 3: fail('too few lines')
if not lines[0].startswith('spec:'): fail('missing spec: line')

m = re.match(r'^G(\d+) sep "([^"]*)"(?: w ([\d,]*))? pad ([012]) exc ([\d,]*)$', lines[1])
if not m: fail('G line does not parse')
R = int(m.group(1)); sep = m.group(2); W = [int(x) for x in m.group(3).split(',')] if m.group(3) else []
pad = int(m.group(4)); exc_list = [int(x) for x in m.group(5).split(',')] if m.group(5) else []
if len(set(exc_list)) != len(exc_list): fail('duplicate exc index')
if pad == 1 and len(W) * 1 == 0: fail('pad 1 requires widths')
exc_set = set(exc_list)
exc = {}
for k, row in enumerate(exc_list):
    payload = lines[3 + k]
    border = '+' + '+'.join('-' * (w + 2) for w in W) + '+'
    exc[row] = border if (pad == 1 and payload == '=B') else payload
if len(lines) != 3 + len(exc_list): fail('payload line count != exc count')

def time_parse(v):
    m = re.match(r'^(\d{1,2}):(\d{2}):(\d{2})$', v)
    if m: return int(m.group(1)) * 3600 + int(m.group(2)) * 60 + int(m.group(3))
    m = re.match(r'^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(Z?)$', v)
    if m:
        return int(datetime(int(m.group(1)), int(m.group(2)), int(m.group(3)), int(m.group(4)), int(m.group(5)), int(m.group(6)), tzinfo=timezone.utc).timestamp())
    m = re.match(r'^(\d{4})-(\d{2})-(\d{2})$', v)
    if m:
        return int(datetime(int(m.group(1)), int(m.group(2)), int(m.group(3)), tzinfo=timezone.utc).timestamp())
    return None

def time_render(base, secs):
    if re.match(r'^\d{1,2}:\d{2}:\d{2}$', base):
        h = math.floor(secs / 3600); rem = secs - h * 3600
        mi = math.floor(rem / 60); s2 = rem - mi * 60
        p = lambda n: str(n).zfill(2)
        return f'{p(h)}:{p(mi)}:{p(s2)}'
    d = datetime.fromtimestamp(secs, tz=timezone.utc)
    day = d.strftime('%Y-%m-%d')
    if re.match(r'^\d{4}-\d{2}-\d{2}$', base): return day
    z = 'Z' if base.endswith('Z') else ''
    return f'{day}T{d.strftime("%H:%M:%S")}{z}'

def num_parse(tok):
    if not re.match(r'^-?\d+(\.\d+)?$', tok): return None
    dot = tok.find('.'); dec = 0 if dot < 0 else len(tok) - dot - 1
    digits = tok[1:] if tok.startswith('-') else tok
    dotd = digits.find('.')
    int_digits = len(digits) if dotd < 0 else dotd
    units = int(math.floor(Decimal(tok) * (10 ** dec) + Decimal('0.5')))
    return (units, dec, int_digits)

def num_render(fmt, units):
    _, dec, width = fmt
    neg = units < 0; a = abs(units)
    if dec == 0:
        out = str(a).zfill(width)
    else:
        ip = a // (10 ** dec); fp = a % (10 ** dec)
        out = str(ip).zfill(width) + '.' + str(fp).zfill(dec)
    return ('-' if neg else '') + out

def affix_split(v):
    m = re.match(r'^(.*?)(-?\d+(?:\.\d+)?)([^\d]*)$', v, re.S)
    if not m: return None
    num = num_parse(m.group(2))
    if num is None: return None
    return (m.group(1), num, m.group(3))

def parse_spec(s):
    if s.startswith('='): return ('const', s[1:])
    if s.startswith('^['):
        cut = s.find(']')
        if cut < 0: return ('literal', s.split('|'))
        return ('plex', s[2:cut], s[cut + 1:].split('|'))
    m = re.match(r'^(.*?)@([+-])(\d+)s$', s)
    if m and time_parse(m.group(1)) is not None:
        return ('time', m.group(1), int(m.group(3)) * (1 if m.group(2) == '+' else -1))
    m = re.match(r'^(.*?)(-?\d+(?:\.\d+)?)([+-])(\d+(?:\.\d+)?)\*(~r|r)([^\d]*)$', s, re.S)
    if m:
        base = num_parse(m.group(2)); step = num_parse(m.group(4))
        if base and step:
            units, bdec, bwidth = base
            sdec = len(m.group(4).split('.')[1]) if '.' in m.group(4) else 0
            s_units = int(step[0] * (10 ** (bdec - sdec)))
            if m.group(3) == '-': s_units = -s_units
            return ('affine', m.group(1), (units, bdec, bwidth), s_units, m.group(6), m.group(5) == '~r')
    if s.endswith('*'): return ('cycle', s[:-1].split('|'))
    return ('literal', s.split('|'))

def render(model, r):
    kind = model[0]
    if kind == 'const': return model[1]
    if kind == 'affine':
        _, pre, base, step_units, post, _ = model
        return pre + num_render(base, base[0] + step_units * r) + post
    if kind == 'time':
        _, base, step = model
        return time_render(base, time_parse(base) + step * r)
    if kind == 'cycle': return model[1][r % len(model[1])]
    if kind == 'plex':
        _, pre, lst = model
        return pre + (lst[r] if r < len(lst) else '')
    return model[1][r] if r < len(model[1]) else ''

specs = [parse_spec(s) for s in lines[2].split(' ; ')]
K = len(specs)
if pad == 1 and len(W) != K: fail('width count != spec count')
modeled = R - len(exc_list)
out = []
ri = 0
for i in range(R):
    e = exc.get(i)
    if e is not None: out.append(e); continue
    rr = modeled - 1 - ri
    cells = []
    for mm in specs:
        r = rr if (mm[0] == 'affine' and mm[5]) else ri
        cells.append(render(mm, r))
    if pad == 1:
        out.append('|' + '|'.join(' ' + c.ljust(W[ci]) + ' ' for ci, c in enumerate(cells)) + '|')
    elif pad == 2:
        out.append('|' + '|'.join(' ' + c + ' ' for c in cells) + '|')
    elif sep == '|':
        out.append('|'.join(cells))
    else:
        out.append(sep.join(cells))
    ri += 1
result = '\n'.join(out) + '\n'
if result == src:
    print(f'OK byte-exact ({R} rows, {K} cols)')
    sys.exit(0)
fail('reconstruction differs from source')
