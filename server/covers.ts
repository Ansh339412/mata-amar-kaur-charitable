export function validCover(data: unknown) {
  if (
    typeof data !== "string" ||
    data.length > 700000 ||
    !data.startsWith("data:image/jpeg;base64,")
  )
    return false;
  try {
    const s = atob(data.slice(23));
    const word = (i: number) => s.charCodeAt(i) * 256 + s.charCodeAt(i + 1);
    if (word(0) !== 0xffd8 || word(s.length - 2) !== 0xffd9) return false;
    let frame = false;
    for (let i = 2; i + 4 < s.length;) {
      const tag = word(i),
        size = word(i + 2);
      if (size < 2 || i + size + 2 > s.length) return false;
      if (tag === 0xffc0 || tag === 0xffc2) {
        const h = word(i + 5),
          w = word(i + 7);
        if (!h || !w || h > 1600 || w > 1600 || frame) return false;
        frame = true;
      } else if (tag === 0xffda) return frame && i + size + 4 < s.length;
      else if (tag === 0xffe2) {
        if (size > 8192 || !s.startsWith("ICC_PROFILE\0", i + 4)) return false;
      } else if (![0xffe0, 0xffdb, 0xffc4, 0xffdd].includes(tag)) return false;
      i += size + 2;
    }
  } catch {}
  return false;
}
