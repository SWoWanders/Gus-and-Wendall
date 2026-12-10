# Gaussian splat PLY -> compact .wgsp for the show's own splat renderer (splat.js)
# axes: the splat world is y-up with its camera looking down -z; the show is z-up. (x, y, z) -> (x, -z, y) * scale
import sys, struct, numpy as np
src, dst, scale, keep = sys.argv[1], sys.argv[2], float(sys.argv[3]), int(sys.argv[4])
b = open(src, 'rb').read(); i = b.index(b'end_header\n') + 11
props = [l.split()[-1] for l in b[:i].decode().splitlines() if l.startswith('property')]
a = np.frombuffer(b[i:], dtype='<f4').reshape(-1, len(props)); P = {p: a[:, k].astype(np.float64) for k, p in enumerate(props)}
op = 1 / (1 + np.exp(-P['opacity'])); sc = np.exp(np.stack([P['scale_0'], P['scale_1'], P['scale_2']], 1))
q = np.stack([P['rot_0'], P['rot_1'], P['rot_2'], P['rot_3']], 1); q /= np.linalg.norm(q, axis=1, keepdims=True)
imp = op * np.cbrt(sc.prod(1)); m = op > .04
idx = np.where(m)[0]; idx = idx[np.argsort(-imp[idx])][:keep]; idx.sort()
print('kept', len(idx), 'of', len(op))
pos = np.stack([P['x'], P['y'], P['z']], 1)[idx]; op = op[idx]; sc = sc[idx]; q = q[idx]
col = np.clip(.5 + .28209479 * np.stack([P['f_dc_0'], P['f_dc_1'], P['f_dc_2']], 1)[idx], 0, 1)
w, x, y, z = q.T
R = np.stack([np.stack([1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (x * z + w * y)], 1),
              np.stack([2 * (x * y + w * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x)], 1),
              np.stack([2 * (x * z - w * y), 2 * (y * z + w * x), 1 - 2 * (x * x + y * y)], 1)], 1)   # (N,3,3)
M = R * sc[:, None, :]; cov = M @ M.transpose(0, 2, 1)
A = np.array([[1, 0, 0], [0, 0, -1], [0, 1, 0]], float) * scale
pos2 = pos @ A.T; cov2 = A @ cov @ A.T
c6 = np.stack([cov2[:, 0, 0], cov2[:, 0, 1], cov2[:, 0, 2], cov2[:, 1, 1], cov2[:, 1, 2], cov2[:, 2, 2]], 1)
rgba = np.concatenate([col, op[:, None]], 1); rgba = np.round(rgba * 255).astype(np.uint8)
N = len(idx)
with open(dst, 'wb') as f:
    f.write(b'WGSP'); f.write(struct.pack('<II', 1, N))
    f.write(pos2.astype('<f2').tobytes()); f.write(c6.astype('<f2').tobytes()); f.write(rgba.tobytes())
print('bytes', 12 + N * 22, 'pos range', pos2.min(0), pos2.max(0), 'cov max', np.abs(c6).max(), 'tiny cov', (np.abs(c6[:, [0, 3, 5]]) < 6e-8).mean())
