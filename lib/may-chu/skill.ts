import { promises as fs } from 'node:fs';
import path from 'node:path';
import { gopSkill, Skill, type TSkill } from '../skill';

const TEP = path.join(process.cwd(), 'du-lieu', 'skill.json');
export async function docSkill(): Promise<TSkill[]> {
  try { const d = JSON.parse(await fs.readFile(TEP, 'utf8')); return gopSkill((Array.isArray(d) ? d : []).map(x => Skill.safeParse(x)).filter(r => r.success).map(r => r.data!)); } catch { return gopSkill(null); }
}
export async function ghiSkill(ds: TSkill[]) { await fs.mkdir(path.dirname(TEP), { recursive: true }); await fs.writeFile(TEP, JSON.stringify(ds, null, 1)); }
