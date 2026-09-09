// src/utils/faceWarp.ts
import { LandmarkPoint } from '../components/OffspringFace3D';

interface Pt { x: number; y: number; }

// Solve the 6x6 linear system for an affine transform mapping 3 src points -> 3 dst points.
const solveAffine = (src: [Pt, Pt, Pt], dst: [Pt, Pt, Pt]): number[] | null => {
  const A: number[][] = [
    [src[0].x, src[0].y, 1, 0, 0, 0],
    [0, 0, 0, src[0].x, src[0].y, 1],
    [src[1].x, src[1].y, 1, 0, 0, 0],
    [0, 0, 0, src[1].x, src[1].y, 1],
    [src[2].x, src[2].y, 1, 0, 0, 0],
    [0, 0, 0, src[2].x, src[2].y, 1],
  ];
  const b = [dst[0].x, dst[0].y, dst[1].x, dst[1].y, dst[2].x, dst[2].y];

  const n = 6;
  for (let col = 0; col < n; col++) {
    let pivot = col;
    for (let row = col + 1; row < n; row++) {
      if (Math.abs(A[row][col]) > Math.abs(A[pivot][col])) pivot = row;
    }
    if (Math.abs(A[pivot][col]) < 1e-10) return null;
    [A[col], A[pivot]] = [A[pivot], A[col]];
    [b[col], b[pivot]] = [b[pivot], b[col]];

    for (let row = 0; row < n; row++) {
      if (row === col) continue;
      const factor = A[row][col] / A[col][col];
      for (let k = col; k < n; k++) A[row][k] -= factor * A[col][k];
      b[row] -= factor * b[col];
    }
  }
  return [b[0] / A[0][0], b[3] / A[3][3], b[1] / A[1][1], b[4] / A[4][4], b[2] / A[2][2], b[5] / A[5][5]];
};

export const warpFaceToTarget = (
  sourceCanvas: HTMLCanvasElement,
  sourceLandmarks: LandmarkPoint[],
  targetLandmarks: LandmarkPoint[],
  triangles: number[],
  outWidth: number,
  outHeight: number
): HTMLCanvasElement => {
  const out = document.createElement('canvas');
  out.width = outWidth;
  out.height = outHeight;
  const ctx = out.getContext('2d')!;

  const srcPx = (i: number): Pt => ({
    x: sourceLandmarks[i].x * sourceCanvas.width,
    y: sourceLandmarks[i].y * sourceCanvas.height,
  });
  const dstPx = (i: number): Pt => ({
    x: targetLandmarks[i].x * outWidth,
    y: targetLandmarks[i].y * outHeight,
  });

  for (let t = 0; t < triangles.length; t += 3) {
    const [ia, ib, ic] = [triangles[t], triangles[t + 1], triangles[t + 2]];
    const srcTri: [Pt, Pt, Pt] = [srcPx(ia), srcPx(ib), srcPx(ic)];
    const dstTri: [Pt, Pt, Pt] = [dstPx(ia), dstPx(ib), dstPx(ic)];

    const m = solveAffine(srcTri, dstTri);
    if (!m) continue;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(dstTri[0].x, dstTri[0].y);
    ctx.lineTo(dstTri[1].x, dstTri[1].y);
    ctx.lineTo(dstTri[2].x, dstTri[2].y);
    ctx.closePath();
    ctx.clip();

    ctx.transform(m[0], m[1], m[2], m[3], m[4], m[5]);
    ctx.drawImage(sourceCanvas, 0, 0);
    ctx.restore();
  }

  return out;
};