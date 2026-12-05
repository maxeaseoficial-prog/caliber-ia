import { readdir, readFile } from 'fs/promises';
import path from 'path';

// Lê a base de conhecimento da Cáliber (pasta base-de-conhecimento) e junta os arquivos em um texto.
export async function loadKnowledge(): Promise<string> {
  const dir = path.join(process.cwd(), 'base-de-conhecimento');
  const files = (await readdir(dir)).filter((f) => f.endsWith('.md')).sort();
  const parts: string[] = [];
  for (const file of files) {
    const content = await readFile(path.join(dir, file), 'utf-8');
    parts.push(`### Arquivo: ${file}\n\n${content}`);
  }
  return parts.join('\n\n---\n\n');
}
