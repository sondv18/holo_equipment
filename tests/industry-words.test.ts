// SPDX-License-Identifier: GPL-3.0-or-later
// Không sót chữ ngành cho thuê xe (khuôn HOLO CarRental) trong từ điển tiếng Anh, giao diện và tài liệu.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { EN } from '../packages/shared/src/i18n/en/index.ts';

const root = path.resolve(import.meta.dirname, '..');
const files = (dir: string, re: RegExp): string[] =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    const p = path.join(dir, d.name);
    if (d.name === 'node_modules' || d.name === 'dist') return [];
    return d.isDirectory() ? files(p, re) : re.test(d.name) ? [p] : [];
  });
const VI_CAR = /\bxe\b|ô tô|xe máy|biển số|bằng lái|GPLX|đăng kiểm/i;
const EN_CAR = /\bvehicles?\b|\bcars?\b|motorbike|odometer|driving licen[cs]e|licen[cs]e plate|\bfleet\b/i;

describe('chữ ngành khác sót từ khuôn', () => {
  it('từ điển tiếng Anh không có câu về xe', async () => {
    const onb = (await import('../apps/web/src/onboarding/i18n.en.ts')).default;
    const bad = Object.entries({ ...EN, ...onb }).filter(([k, v]) => VI_CAR.test(k) || EN_CAR.test(v));
    expect(bad).toEqual([]);
  });
  it('giao diện, máy chủ, tài liệu không có chữ về xe', () => {
    const list = [
      ...files(path.join(root, 'apps/web/src'), /\.tsx?$/),
      ...files(path.join(root, 'apps/server/src'), /\.ts$/),
      ...files(path.join(root, 'docs'), /\.(md|txt)$/),
      path.join(root, 'README.md'),
    ]
      // 01-mo-ta (bảng so sánh với ngành khác), 03-ke-hoach (ghi lại việc đổi từ khuôn xe) được nhắc chữ xe có chủ ý.
      .filter((f) => !/i18n[\\/]en|\.test\.ts$|onboarding\.md$|01-mo-ta-san-pham\.md$|03-ke-hoach\.md$/.test(f));
    const bad: string[] = [];
    for (const f of list) {
      fs.readFileSync(f, 'utf8').split('\n').forEach((line, i) => {
        if (VI_CAR.test(line) || EN_CAR.test(line)) bad.push(`${path.relative(root, f)}:${i + 1}: ${line.trim().slice(0, 80)}`);
      });
    }
    expect(bad).toEqual([]);
  });
});
