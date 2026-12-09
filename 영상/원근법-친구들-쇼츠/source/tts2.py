"""Two-voice edge-tts (via the session proxy): reads lines.json [{id,text,voice,rate,pitch}] → voices/<id>.wav + dur.json"""
import os, sys, runpy, edge_tts
_i = edge_tts.Communicate.__init__
def init(self, *a, **k):
    k.setdefault('proxy', os.environ.get('HTTPS_PROXY')); _i(self, *a, **k)
edge_tts.Communicate.__init__ = init
sys.argv = [os.path.join(os.environ['LIB'], 'core/tts/tts_zh.py')] + sys.argv[1:]
runpy.run_path(sys.argv[0], run_name='__main__')
