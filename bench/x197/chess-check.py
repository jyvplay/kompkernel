"""Finite witness check using python-chess, not SAT/Lean upper-bound proof."""
import sys,json,hashlib,subprocess
from pathlib import Path
sys.path.insert(0,'.cache/x197/python');import chess
R=Path('bench/x197/receipts');fen='1Q1Qn1b1/Q3P2q/2k2r2/Q3QN2/pP1Q1P2/b1NKB2r/2Rn2R1/1q1q3B w - - 11 96'
b=chess.Board(fen);assert b.is_valid();moves=list(b.legal_moves);rows=[]
for m in moves:
 c=b.copy();c.push(m);rows.append(dict(move=m.uci(),check=c.is_check(),mate=c.is_checkmate()))
assert len(rows)==63 and all(r['check'] for r in rows) and sum(r['mate'] for r in rows)==23
commit=(R/'chess-commit.txt').read_text().strip();data=subprocess.check_output(['gh','api',f'repos/double-ai/double-check/contents/README.md?ref={commit}','-H','Accept: application/vnd.github.raw+json']);p=Path('.cache/x197/research/doubleai-chess-README.md');p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes(data)
import io,chess.pgn
pgn=subprocess.check_output(['gh','api',f'repos/double-ai/double-check/contents/data/allcheck63.pgn?ref={commit}','-H','Accept: application/vnd.github.raw+json']);p.with_name('allcheck63.pgn').write_bytes(pgn)
game=chess.pgn.read_game(io.StringIO(pgn.decode()));assert game is not None and not game.errors
position=game.board();assert position.fen()==chess.Board().fen();plies=0
for move in game.mainline_moves():assert move in position.legal_moves;position.push(move);plies+=1
assert position.fen()==fen and plies==190
out=dict(pgnSha256=hashlib.sha256(pgn).hexdigest(),legalPlies=plies,fen=fen,library='python-chess',version=chess.__version__,legal=63,checking=63,mate=23,moves=rows,repo='double-ai/double-check',commit=commit,readmeSha256=hashlib.sha256(data).hexdigest(),reachability='190 legal plies from standard initial position',upperBound='NOT_RUN',Lean='NOT_RUN',scope='finite witness and reaching-game replay only; no proof of maximum')
(R/'chess-check.json').write_text(json.dumps(out,indent=2));print({k:v for k,v in out.items() if k!='moves'})
