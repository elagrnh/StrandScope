"""Dark component counting on a toy scalp field or a local grayscale crop."""
from random import Random
from math import sin, cos, hypot

W, H = 300, 200
DEFAULTS = dict(threshold=96, minimum=12, area=100)


def phantom():
    rng = Random(67)
    field = [[round(176+14*sin(x/48)+9*cos(y/28)+rng.gauss(0,4))
              for x in range(W)] for y in range(H)]
    for _ in range(110):
        field[rng.randrange(H)][rng.randrange(W)] = 41
    for j in range(8):
        for i in range(12):
            cx,cy = i*25+rng.randint(6,18), j*25+rng.randint(6,18)
            radius, shade = rng.uniform(2.2,4.7), rng.randint(24,87)
            for y in range(cy-6,cy+7):
                for x in range(cx-6,cx+7):
                    r = hypot(x-cx,y-cy)
                    if r <= radius:
                        field[y][x] = round(shade+10*r/radius)
                    elif r < radius+1.6:
                        field[y][x] = 128
    return field


def components(field, threshold, minimum):
    """Flood-fill dark pixels with 8-connectivity. Report centroids and areas."""
    h, w = len(field), len(field[0])
    mask = [[v < threshold for v in line] for line in field]
    for j in range(h):
        for i in range(w):
            if not mask[j][i]:
                continue
            stack = [(i,j)]
            mask[j][i] = False
            sx = sy = size = 0
            while stack:
                x,y = stack.pop()
                sx,sy,size = sx+x,sy+y,size+1
                for yy in range(max(0,y-1), min(h,y+2)):
                    for xx in range(max(0,x-1), min(w,x+2)):
                        if mask[yy][xx]:
                            mask[yy][xx] = False
                            stack.append((xx,yy))
            if size >= minimum:
                yield [round(sx/size,2),round(sy/size,2),size]


def run(threshold, minimum, area, pixels=None):
    if pixels is None:
        field = phantom()
    else:
        if not isinstance(pixels,list) or len(pixels)!=W*H or any(
                type(x) is not int or not 0<=x<=255 for x in pixels):
            raise ValueError('Expected 300 × 200 grayscale bytes')
        field = [pixels[i:i+W] for i in range(0,len(pixels),W)]
    dots = list(components(field,threshold,minimum))
    return dict(field=field,dots=dots,threshold=threshold,
                metrics=[len(dots),round(len(dots)*100/area,2),
                         round(100*sum(p[2] for p in dots)/(W*H),2)])


def rows(data):
    yield 'x_px', 'y_px', 'area_px'
    yield from data['dots']
