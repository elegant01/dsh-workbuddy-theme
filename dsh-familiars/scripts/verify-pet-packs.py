# 校验动作包宠物目录：清单字段、每个 webp 的网格尺寸与清单一致、透明通道存在。
import json
import os
import sys
from PIL import Image

root = sys.argv[1] if len(sys.argv) > 1 else 'C:/Users/4399/.dsh/workbuddy-theme/pets'
total_bad = 0
for pet_id in sorted(os.listdir(root)):
    pet_dir = os.path.join(root, pet_id)
    pj = os.path.join(pet_dir, 'pet.json')
    if not os.path.isfile(pj):
        continue
    manifest = json.load(open(pj, encoding='utf-8'))
    if manifest.get('spriteVersionNumber') != 3:
        continue
    fw, fh = manifest['frame']['w'], manifest['frame']['h']
    cols = manifest['cols']
    bad = []
    size_mb = 0
    for name, action in manifest['actions'].items():
        path = os.path.join(pet_dir, action['file'])
        if not os.path.isfile(path):
            bad.append(name + ': 文件缺失')
            continue
        size_mb += os.path.getsize(path)
        im = Image.open(path)
        rows = (action['frames'] + cols - 1) // cols
        expect = (fw * cols, fh * rows)
        if im.size != expect:
            bad.append('%s: 尺寸 %s != %s' % (name, im.size, expect))
        if im.mode != 'RGBA':
            bad.append(name + ': 无透明通道')
    size_mb //= 1024 * 1024
    status = 'OK' if not bad else 'FAIL'
    total_bad += len(bad)
    print('%-12s %s  %d 动作  %dMB  帧 %dx%d' % (pet_id, status, len(manifest['actions']), size_mb, fw, fh))
    for line in bad:
        print('   ', line)
print('全部合格' if total_bad == 0 else '有 %d 处问题' % total_bad)
