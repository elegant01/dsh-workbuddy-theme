# fetch-pet-pack.py — 从 aigengtu.com 下载动作包，裁切/缩放/重编码成插件格式 B 宠物。
# 用法: py -3 scripts/fetch-pet-pack.py --pack dsh --out <宠物目录> [--cache <缓存目录>] [--height 208]
# 素材授权: 蓝毛小女仆=dsh-pet「禁商用、二创须署名」；其余四包=aboutme-pets AI 生成批次，非商用。
import argparse
import io
import json
import os
import sys
import urllib.request

MANIFEST_URL = 'https://aigengtu.com/public/pet-anims.json'
UA = {'User-Agent': 'Mozilla/5.0 (pet-pack-fetch)'}

# 各包选型：槽位名(=输出文件名)五只统一，渲染层只认槽位；值是 (该包源动作名, 是否循环)。
# 包之间动作命名有差异（前缀有无、动作有无），每只已按包内实有清单逐一对过。
def _slots(mapping):
    # 简写：槽位 -> 源动作名；循环与否按下表推（一次性动作播完回 idle）。
    loops = {'idle', 'working', 'thinking', 'waiting', 'failed', 'drag', 'sleep'}
    return {zh: (slot, slot in loops) for slot, zh in mapping.items()}


PACKS = {
    'dsh': {
        'display': '蓝毛小女仆',
        'desc': '素材来自 dsh-pet / aboutme-pets（非商用，署名保留）。',
        'actions': _slots({
            'idle': '待机呼吸休闲', 'working': '工作状态-忙碌点按', 'thinking': '工作状态-思考冒泡',
            'waiting': '工作状态-原地踱步张望', 'failed': '工作状态-垂头叹气冒汗',
            'celebrate': '工作状态-雀跃庆祝', 'wave': '点击回应-元气挥手', 'hop': '点击回应-开心跃动',
            'drag': '被鼠标拖拽悬空反馈', 'mutter': '碎碎念-对屏碎碎念', 'sleep': '原地小憩沉眠',
            'breathe-yawn': '哈欠连天', 'breathe-stretch': '超大伸懒腰', 'breathe-look': '东张西望',
            'breathe-doze': '打瞌睡被惊醒',
            'snack-token': '吃Token', 'snack-chips': '大口吃零食', 'snack-caught': '偷吃零食被抓住',
            'egg-whale': '蓝鲸现世', 'egg-bubbles': '鲸鱼吐泡泡特效', 'egg-tail': '用鲸鱼尾巴拍打地面',
            'egg-dance': '优雅女仆舞', 'greet': '女仆屈膝礼仪',
            'season-moon': '中秋赏月吃月饼', 'season-xmas': '装点圣诞树',
            'season-firework': '放烟花', 'season-fu': '写福字',
        }),
    },
    'gpt': {
        'display': 'GPT娘',
        'desc': '素材来自 aboutme-pets AI 生成批次（非商用，署名保留）。',
        'actions': _slots({
            'idle': '待机呼吸休闲', 'working': '忙碌点按', 'thinking': '思考冒泡',
            'waiting': '原地踱步张望', 'failed': '垂头叹气冒汗',
            'celebrate': '雀跃庆祝', 'wave': '元气挥手', 'hop': '开心跃动',
            'drag': '被鼠标拖拽悬空反馈', 'mutter': '对屏碎碎念', 'sleep': '原地小憩沉眠',
            'breathe-yawn': '哈欠连天', 'breathe-stretch': '超大伸懒腰', 'breathe-look': '东张西望',
            'breathe-doze': '打瞌睡被惊醒',
            'snack-token': '吃Token', 'snack-chips': '大口吃零食', 'snack-caught': '偷吃零食被抓住',
            'egg-whale': '白龙现世', 'egg-bubbles': '龙息吐泡泡特效', 'egg-tail': '用龙尾拍打地面',
            'egg-dance': '优雅提裙旋舞', 'greet': '提裙屈膝礼仪',
            'season-moon': '中秋赏月吃月饼', 'season-xmas': '装点圣诞树',
            'season-firework': '放烟花', 'season-fu': '写吉祥纹',
        }),
    },
    'claude': {
        'display': 'Claude娘',
        'desc': '素材来自 aboutme-pets AI 生成批次（非商用，署名保留）。',
        'actions': _slots({
            'idle': '待机呼吸休闲', 'working': '工作状态-忙碌点按', 'thinking': '工作状态-思考冒泡',
            'waiting': '工作状态-清点归档', 'failed': '工作状态-垂头叹气冒汗',
            'celebrate': '工作状态-雀跃庆祝', 'wave': '点击回应-元气挥手', 'hop': '点击回应-开心跃动',
            'drag': '被鼠标拖拽悬空反馈', 'mutter': '碎碎念-对屏碎碎念', 'sleep': '原地小憩沉眠',
            'breathe-yawn': '哈欠连天', 'breathe-stretch': '超大伸懒腰', 'breathe-look': '东张西望',
            'breathe-doze': '打瞌睡被惊醒',
            'snack-token': '吃Token', 'snack-chips': '吸布丁', 'snack-caught': '偷吃零食被抓住',
            'egg-whale': '书灵现世', 'egg-bubbles': '蝴蝶蜜蜂环绕头顶开花', 'egg-tail': '敲木鱼',
            'egg-dance': '弹空气吉他', 'greet': '淑女屈膝礼',
            'season-moon': '中秋赏月吃月饼', 'season-xmas': '装点圣诞树',
            'season-firework': '放孔明灯',
        }),
    },
    'gemini': {
        'display': 'Gemini娘',
        'desc': '素材来自 aboutme-pets AI 生成批次（非商用，署名保留）。',
        'actions': _slots({
            'idle': '待机呼吸休闲', 'working': '工作状态-忙碌点按', 'thinking': '工作状态-思考冒泡',
            'waiting': '工作状态-原地踱步张望', 'failed': '玩游戏气急败坏',
            'celebrate': '工作状态-雀跃庆祝', 'wave': '点击回应-元气挥手', 'hop': '点击回应-开心跃动',
            'drag': '被鼠标拖拽悬空反馈', 'mutter': '碎碎念-对屏碎碎念', 'sleep': '原地小憩沉眠',
            'breathe-yawn': '哈欠连天', 'breathe-stretch': '超大伸懒腰', 'breathe-look': '照镜子',
            'breathe-doze': '打瞌睡被惊醒',
            'snack-token': '吃Token', 'snack-chips': '大口吃零食', 'snack-caught': '偷吃零食被抓住',
            'egg-whale': '星星精灵现世', 'egg-bubbles': '嘟嘴吹泡泡特效', 'egg-tail': '用蓬松紫色猫尾拍打地面',
            'egg-dance': '优雅猫耳娘舞', 'greet': '猫耳娘屈膝礼仪',
            'season-xmas': '装点圣诞树', 'season-firework': '放烟花', 'season-fu': '写福字',
        }),
    },
    'qwen': {
        'display': '通义千问娘',
        'desc': '素材来自 aboutme-pets AI 生成批次（非商用，署名保留）。',
        'actions': _slots({
            'idle': '待机呼吸休闲', 'working': '工作状态-忙碌点按', 'thinking': '工作状态-思考冒泡',
            'waiting': '合扇敲掌·等待不耐烦', 'failed': '工作状态-垂头叹气冒汗',
            'celebrate': '工作状态-雀跃庆祝', 'wave': '元气挥手', 'hop': '开心跃动',
            'drag': '被鼠标拖拽悬空反馈', 'mutter': '碎碎念-对屏碎碎念', 'sleep': '原地小憩沉眠',
            'breathe-yawn': '哈欠连天', 'breathe-stretch': '超大伸懒腰', 'breathe-look': '东张西望',
            'breathe-doze': '打瞌睡被惊醒',
            'snack-token': '吃Token', 'snack-chips': '大口吃零食', 'snack-caught': '偷吃零食被抓住',
            'egg-whale': '徽章灵雀现世', 'egg-bubbles': '折扇吹泡泡特效', 'egg-tail': '踢毽子',
            'egg-dance': '优雅折扇舞', 'greet': '淑女屈膝礼',
            'season-moon': '中秋赏月吃月饼', 'season-xmas': '装点圣诞树',
            'season-firework': '放烟花', 'season-fu': '写福字',
        }),
    },
}
# alpha 低于该值的像素视作透明（源图有轻微噪点底）。
ALPHA_THRESHOLD = 8
# 裁切框投票剔除的槽位：特效/道具类动作（现世特效、泡泡、烟花、月亮、圣诞树、乱飞零食）
# 的包围盒远超角色本体，纳入会把框撑宽近一倍。槽位五只统一，按槽位排除确定性最强——
# 曾试按包围盒面积自适应，dsh 包框从 327 宽漂到 399（角色小一圈），退回槽位方案。
CROP_EXCLUDE_SLOTS = {'egg-whale', 'egg-bubbles', 'season-firework', 'season-moon',
                      'season-xmas', 'snack-chips', 'snack-token'}


def fetch(url, binary=False):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=60) as resp:
        data = resp.read()
    return data if binary else data.decode('utf-8')


def download(url, cache_path):
    if os.path.exists(cache_path) and os.path.getsize(cache_path) > 0:
        with open(cache_path, 'rb') as fh:
            return fh.read()
    data = fetch(url, binary=True)
    os.makedirs(os.path.dirname(cache_path), exist_ok=True)
    with open(cache_path, 'wb') as fh:
        fh.write(data)
    return data


def main():
    from PIL import Image

    parser = argparse.ArgumentParser()
    parser.add_argument('--pack', required=True, choices=sorted(PACKS.keys()))
    parser.add_argument('--out', required=True)
    parser.add_argument('--cache', default=os.path.join(os.path.dirname(__file__), '.petcache'))
    parser.add_argument('--height', type=int, default=208)
    parser.add_argument('--margin', type=int, default=8)
    parser.add_argument('--quality', type=int, default=80)
    args = parser.parse_args()

    pack_cfg = PACKS[args.pack]
    selection = pack_cfg['actions']
    manifest = json.loads(fetch(MANIFEST_URL))
    pack = next((p for p in manifest['packs'] if p['id'] == args.pack), None)
    if pack is None:
        sys.exit('manifest 里找不到包 ' + args.pack)
    by_id = {a['id']: a for a in pack['actions']}
    missing = [name for name in selection if name not in by_id]
    if missing:
        sys.exit('动作名对不上: ' + ', '.join(missing))

    # 1) 下载并切帧
    sheets = {}   # file -> (action meta, [frames])
    for zh, (file, loop) in selection.items():
        meta = by_id[zh]
        if meta['frames'] > meta['cols'] * meta['rows']:
            sys.exit('帧数超出网格容量: ' + zh)
        raw = download(meta['img'], os.path.join(args.cache, args.pack, file + '.webp'))
        sheet = Image.open(io.BytesIO(raw)).convert('RGBA')
        fw, fh = meta['w'], meta['h']
        if sheet.size != (fw * meta['cols'], fh * meta['rows']):
            sys.exit('整表尺寸与清单不符: %s %s' % (zh, sheet.size))
        frames = []
        for i in range(meta['frames']):
            col, row = i % meta['cols'], i // meta['cols']
            frames.append(sheet.crop((col * fw, row * fh, (col + 1) * fw, (row + 1) * fh)))
        sheets[file] = (meta, frames)
        print('下载 %s -> %s.webp (%d 帧)' % (zh, file, len(frames)))

    # 2) 统一裁切框：先求每个动作的阈值化 alpha 包围盒（隔帧采样），
    #    面积离群（特效/道具类）的剔除后取并集，保证角色在各动作间位置一致。
    import numpy as np

    def tight_bbox(frames):
        left, top, right, bottom = None, None, None, None
        for frame in frames[::3]:
            alpha = np.asarray(frame.getchannel('A'))
            ys, xs = np.where(alpha > ALPHA_THRESHOLD)
            if len(xs) == 0:
                continue
            left = xs.min() if left is None else min(left, xs.min())
            top = ys.min() if top is None else min(top, ys.min())
            right = xs.max() + 1 if right is None else max(right, xs.max() + 1)
            bottom = ys.max() + 1 if bottom is None else max(bottom, ys.max() + 1)
        return None if left is None else (left, top, right, bottom)

    boxes = {}
    for file, (meta, frames) in sheets.items():
        if file in CROP_EXCLUDE_SLOTS:
            continue
        box = tight_bbox(frames)
        if box is not None:
            boxes[file] = box
    if not boxes:
        sys.exit('所有帧都是全透明，无法裁切')
    left = min(b[0] for b in boxes.values())
    top = min(b[1] for b in boxes.values())
    right = max(b[2] for b in boxes.values())
    bottom = max(b[3] for b in boxes.values())
    fw, fh = meta['w'], meta['h']
    left = max(0, left - args.margin)
    top = max(0, top - args.margin)
    right = min(fw, right + args.margin)
    bottom = min(fh, bottom + args.margin)
    crop_w, crop_h = right - left, bottom - top
    print('裁切框 (%d,%d)-(%d,%d) = %dx%d' % (left, top, right, bottom, crop_w, crop_h))

    # 3) 裁切 + 缩放到目标帧高 + 重拼网格 + 重编码
    scale = args.height / crop_h
    out_w = max(1, round(crop_w * scale))
    out_h = args.height
    os.makedirs(args.out, exist_ok=True)
    actions_json = {}
    for zh, (file, loop) in selection.items():
        meta, frames = sheets[file]
        cols = meta['cols']
        rows = (len(frames) + cols - 1) // cols
        out = Image.new('RGBA', (out_w * cols, out_h * rows), (0, 0, 0, 0))
        for i, frame in enumerate(frames):
            cropped = frame.crop((left, top, right, bottom)).resize((out_w, out_h), Image.LANCZOS)
            out.paste(cropped, ((i % cols) * out_w, (i // cols) * out_h))
        target = os.path.join(args.out, file + '.webp')
        out.save(target, 'WEBP', quality=args.quality, method=6, alpha_quality=50)
        actions_json[file] = {'file': file + '.webp', 'frames': meta['frames'], 'loop': loop}
        print('写出 %s.webp  %d帧  %dKB' % (file, meta['frames'], os.path.getsize(target) // 1024))
        # 帧全部解码很占内存（一张整表上百 MB），编码完只留首帧给 contact sheet。
        sheets[file] = (meta, frames[:1])
        del frames

    # 4) pet.json（格式 B / spriteVersionNumber 3）
    pet_json = {
        'id': os.path.basename(os.path.normpath(args.out)),
        'displayName': pack_cfg['display'],
        'description': pack_cfg['desc'],
        'spriteVersionNumber': 3,
        'frame': {'w': out_w, 'h': out_h},
        'cols': cols,
        'fps': 12,
        'actions': actions_json,
    }
    with open(os.path.join(args.out, 'pet.json'), 'w', encoding='utf-8') as fh:
        json.dump(pet_json, fh, ensure_ascii=False, indent=2)
        fh.write('\n')

    # 5) contact sheet：每个动作首帧贴棋盘格，人工目检用
    checker = Image.new('RGBA', (out_w, out_h))
    px = checker.load()
    for y in range(out_h):
        for x in range(out_w):
            v = 200 if (x // 8 + y // 8) % 2 == 0 else 235
            px[x, y] = (v, v, v, 255)
    per_row = 6
    names = [file for _, (file, _) in selection.items()]
    rows_ct = (len(names) + per_row - 1) // per_row
    contact = Image.new('RGBA', (out_w * per_row, out_h * rows_ct), (0, 0, 0, 0))
    for i, file in enumerate(names):
        cell = checker.copy()
        cell.alpha_composite(sheets[file][1][0].crop((left, top, right, bottom)).resize((out_w, out_h), Image.LANCZOS))
        contact.paste(cell, ((i % per_row) * out_w, (i // per_row) * out_h))
    contact_path = os.path.join(args.out, '_contact.png')
    contact.convert('RGB').save(contact_path, 'PNG')
    print('contact sheet: ' + contact_path)
    print('完成: %d 个动作 -> %s' % (len(actions_json), args.out))


if __name__ == '__main__':
    main()
