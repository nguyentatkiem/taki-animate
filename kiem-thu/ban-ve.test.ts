import { mkdtempSync, rmSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { expect, it } from 'vitest';
import { dauBoVe } from '../lib/may-chu/ban-ve';
it('sửa mã vẽ thì dấu đổi ngay, chỉ chạm giờ tệp thì không, thiếu mã nguồn thì dùng số phiên bản', () => {
  const d = mkdtempSync(path.join(tmpdir(), 'bv-')), f = path.join(d, 'a.ts'); writeFileSync(f, 'a = 1'); const x = dauBoVe(d); expect(dauBoVe(d)).toBe(x); utimesSync(f, new Date(0), new Date(0)); expect(dauBoVe(d)).toBe(x); writeFileSync(f, 'a = 22'); expect(dauBoVe(d)).not.toBe(x); rmSync(d, { recursive: true }); expect(dauBoVe(d)).toMatch(/^so-\d+$/);
});
