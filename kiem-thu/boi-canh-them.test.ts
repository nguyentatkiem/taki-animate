import { describe, expect, it } from 'vitest';
import { KHO } from '../lib/kho';
import { kiemNen } from '../lib/kho-ve';
import { BOI_CANH_THEM } from '../lib/kho-boi-canh';

describe('12 bối cảnh vẽ tay thêm (lô K1)', () => {
  it('có trong kho, qua bộ kiểm nét vẽ như bối cảnh AI vẽ', () => {
    expect(Object.keys(BOI_CANH_THEM).length).toBe(12);
    for (const [k, v] of Object.entries(BOI_CANH_THEM)) { expect(KHO.boiCanh[k]).toBeTruthy(); expect([k, kiemNen(v.ve)]).toEqual([k, []]); }
    expect(Object.keys(KHO.boiCanh).length).toBeGreaterThanOrEqual(22);
  });
});
