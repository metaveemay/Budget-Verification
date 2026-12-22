#!/usr/bin/env python3
"""Merge Figma dump chunks (JSON files from the Figma plugin dump) into frames/<id>.js"""
import json, sys, os
out = sys.argv[1]; files = sys.argv[2:]
root = None; nodes = []
for f in files:
    d = json.load(open(f))
    root = root or d['root']
    defs = d.get('defs')
    for n in d['nodes']:
        if defs is not None and isinstance(n.get('svg'), int): n['svg'] = defs[n['svg']]
    nodes += d['nodes']
fid = root['i']
os.makedirs('frames', exist_ok=True)
data = {'root': root, 'nodes': nodes}
open(f'frames/{out}.js', 'w').write('(window.FRAMES=window.FRAMES||{})[%s]=%s;\n' % (json.dumps(fid), json.dumps(data, ensure_ascii=False, separators=(',', ':'))))
print(fid, len(nodes), os.path.getsize(f'frames/{out}.js'))
