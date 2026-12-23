import qrcode from 'qrcode-generator';

export function qrPath(text: string): { box: string; d: string } {
  const q = qrcode(0, 'M');
  q.addData(text);
  q.make();
  const n = q.getModuleCount();
  let d = '';
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += `M${c} ${r}h1v1h-1z`;
  return { box: `0 0 ${n} ${n}`, d };
}
