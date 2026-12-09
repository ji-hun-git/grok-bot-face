#!/usr/bin/env python3
"""Colour-vision-deficiency check for the agent state palette.

Simulates protanopia / deuteranopia / tritanopia (Machado, Oliveira & Fernandes 2009,
severity 1.0, applied in linear sRGB) and prints pairwise CIE76 ΔE between state colours.
Pairs with ΔE < 20 under any simulation must NOT be distinguished by colour alone.
Usage: python3 design-bible/tools/cvd.py
"""
import json, itertools, pathlib
M = {
 "protan": [[0.152286,1.052583,-0.204868],[0.114503,0.786281,0.099216],[-0.003882,-0.048116,1.051998]],
 "deutan": [[0.367322,0.860646,-0.227968],[0.280085,0.672501,0.047413],[-0.011820,0.042940,0.968881]],
 "tritan": [[1.255528,-0.076749,-0.178779],[-0.078411,0.930809,0.147602],[0.004733,0.691367,0.303900]],
}
def lin(c): c/=255; return c/12.92 if c<=0.04045 else ((c+0.055)/1.055)**2.4
def unlin(c):
    c=min(1,max(0,c)); return 255*(12.92*c if c<=0.0031308 else 1.055*c**(1/2.4)-0.055)
def hex2rgb(h): h=h.lstrip('#'); return [int(h[i:i+2],16) for i in (0,2,4)]
def sim(rgb,m):
    l=[lin(x) for x in rgb]
    return [unlin(sum(m[r][c]*l[c] for c in range(3))) for r in range(3)]
def lab(rgb):
    r,g,b=[lin(x) for x in rgb]
    X=(0.4124*r+0.3576*g+0.1805*b)/0.95047; Y=0.2126*r+0.7152*g+0.0722*b; Z=(0.0193*r+0.1192*g+0.9505*b)/1.08883
    f=lambda t: t**(1/3) if t>0.008856 else 7.787*t+16/116
    return (116*f(Y)-16, 500*(f(X)-f(Y)), 200*(f(Y)-f(Z)))
dE=lambda a,b: sum((x-y)**2 for x,y in zip(lab(a),lab(b)))**0.5
root=pathlib.Path(__file__).resolve().parent.parent/"tokens"/"tokens.json"
tok=json.load(open(root))["color"]["state"]
states={k:hex2rgb(v["$value"]["hex"]) for k,v in tok.items() if not k.startswith("$")}
print("| 쌍 | 정상 | 적색약(P) | 녹색약(D) | 청색약(T) |\n|---|---:|---:|---:|---:|")
bad=[]
for a,b in itertools.combinations(states,2):
    row=[dE(states[a],states[b])]+[dE(sim(states[a],m),sim(states[b],m)) for m in M.values()]
    flag=" ⚠️" if min(row)<20 else ""
    print(f"| {a} / {b} | "+" | ".join(f"{x:.0f}" for x in row)+f" |{flag}")
    if min(row)<20: bad.append((a,b))
print(f"\nΔE<20 쌍: {len(bad)}개")
