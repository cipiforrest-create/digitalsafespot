import urllib.request,json,os
H={'User-Agent':'dx-world-build'}
for n in('marble_rock_01','dark_rock_02','aerial_rocks_02','patterned_slate_tiles','granite_tile'):
    f=json.loads(urllib.request.urlopen(urllib.request.Request(f'https://api.polyhaven.com/files/{n}',headers=H)).read())
    for k in('Diffuse','nor_gl','Rough','AO','Displacement'):
        if k not in f:print(n,'no',k);continue
        p=f'ph/tex/{n}_{k}.jpg';os.makedirs('ph/tex',exist_ok=True);open(p,'wb').write(urllib.request.urlopen(urllib.request.Request(f[k]['2k']['jpg']['url'],headers=H)).read())
    print(n,'ok',flush=True)
