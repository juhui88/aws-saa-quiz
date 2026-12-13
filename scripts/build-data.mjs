// 문제집 MD + 정답표를 파싱해 src/data/questions.json 과 public/q/* 이미지를 만든다.
// 실행: npm run build:data
import { readFileSync, writeFileSync, mkdirSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const SRC_MD = join(root, "data/source/questions.md");
const SRC_ANS = join(root, "data/source/answers.txt");
const OUT_JSON = join(root, "public/data/questions.json");
const OUT_IMG_DIR = join(root, "public/q");

// 원본 PDF 오류로 Q354 (1)과 문제·보기가 완전히 같은 복제 문항. 정답(D)이 보기와 맞지 않아 제외한다.
const EXCLUDE = new Set(["354-2"]);

const errors = [];

// ---------- 정답 ----------
const answers = new Map();
for (const raw of readFileSync(SRC_ANS, "utf8").split("\n")) {
  const line = raw.trim();
  if (!line || line.startsWith("#")) continue;
  const [id, ans] = line.split(/\s+/);
  if (!/^[A-F]+$/.test(ans)) errors.push(`정답 형식 오류: ${line}`);
  if (answers.has(id)) errors.push(`정답 중복: ${id}`);
  answers.set(id, ans.split(""));
}

// ---------- 문제 ----------
rmSync(OUT_IMG_DIR, { recursive: true, force: true });
mkdirSync(OUT_IMG_DIR, { recursive: true });

const md = readFileSync(SRC_MD, "utf8");
const chunks = md.split(/\n(?=## Q\d)/).slice(1);

const IMG_RE = /^!\[[^\]]*\]\(data:image\/(\w+);base64,([^)]+)\)\s*$/;
const OPT_RE = /^\*\*([A-F])\.\*\*\s?(.*)$/;

/** 하드 줄바꿈된 PDF 텍스트 줄들을 문단으로 합친다. */
function joinLines(lines) {
  let out = "";
  for (const l of lines) {
    const t = l.trim();
    if (!t) continue;
    if (!out) out = t;
    else out += /[.?!:)]$/.test(out) ? "\n" + t : " " + t;
  }
  return out;
}

const questions = [];

for (const chunk of chunks) {
  const lines = chunk.split("\n");
  const head = lines[0].match(/^## Q(\d+)(?: \((\d)\))?/);
  const num = Number(head[1]);
  const id = head[2] ? `${num}-${head[2]}` : String(num);
  const label = head[2] ? `Q${num} (${head[2]})` : `Q${num}`;

  const stem = [];
  const options = [];
  let target = stem; // 현재 블록을 쌓는 곳
  let buf = [];
  let imgCount = 0;

  const flush = () => {
    const text = joinLines(buf);
    if (text) target.push({ t: "text", v: text });
    buf = [];
  };

  for (const line of lines.slice(1)) {
    if (/^\*PDF \d+쪽/.test(line) || line.startsWith("<a id=") || line.trim() === "---") continue;
    const img = line.match(IMG_RE);
    if (img) {
      flush();
      const ext = img[1] === "jpeg" ? "jpg" : img[1];
      const file = `${id}-${++imgCount}.${ext}`;
      writeFileSync(join(OUT_IMG_DIR, file), Buffer.from(img[2], "base64"));
      target.push({ t: "img", src: `/q/${file}` });
      continue;
    }
    let opt = line.match(OPT_RE);
    // 굵게 처리가 빠진 보기(예: "F. ...")도 다음 순서의 보기면 인정
    const plain = line.match(/^([A-F])\.\s(.*)$/);
    if (!opt && plain && options.length && plain[1] === String.fromCharCode(65 + options.length)) opt = plain;
    if (opt) {
      flush();
      const o = { key: opt[1], blocks: [] };
      options.push(o);
      target = o.blocks;
      if (opt[2]) buf.push(opt[2]);
      continue;
    }
    buf.push(line);
  }
  flush();

  // Q477: PDF 레이아웃상 각 보기 이미지가 보기 라벨 "앞"에 붙어 있어 한 칸씩 밀려 있다.
  if (id === "477") {
    const lastStemImg = stem.pop();
    for (let i = options.length - 1; i >= 1; i--) options[i].blocks = options[i - 1].blocks;
    options[0].blocks = [lastStemImg];
  }

  if (EXCLUDE.has(id)) continue;

  const answer = answers.get(id);
  if (!answer) errors.push(`${label}: 정답 없음`);
  else {
    const keys = new Set(options.map((o) => o.key));
    for (const a of answer) if (!keys.has(a)) errors.push(`${label}: 정답 ${a} 가 보기에 없음`);
  }
  if (options.length < 4) errors.push(`${label}: 보기 ${options.length}개`);
  for (const o of options) if (!o.blocks.length) errors.push(`${label}: 보기 ${o.key} 비어 있음`);
  if (!stem.length) errors.push(`${label}: 지문 없음`);

  // "(두 가지 선택)" 같은 표기와 정답 개수 비교
  const stemText = stem.filter((b) => b.t === "text").map((b) => b.v).join(" ");
  const m = stemText.match(/\((두|세|2|3) ?(?:개|가지)[^)]*선택/);
  const expected = m ? ({ 두: 2, 세: 3 }[m[1]] ?? Number(m[1])) : 1;
  if (answer && answer.length !== expected)
    errors.push(`${label}: 지문상 ${expected}개 선택인데 정답 ${answer.join("")}`);

  questions.push({ id, num, label, stem, options, answer: answer ?? [] });
}

for (const id of answers.keys())
  if (!EXCLUDE.has(id) && !questions.some((q) => q.id === id)) errors.push(`정답표에만 있는 문항: ${id}`);

mkdirSync(dirname(OUT_JSON), { recursive: true });
writeFileSync(OUT_JSON, JSON.stringify(questions));

const multi = questions.filter((q) => q.answer.length > 1).length;
console.log(`문항 ${questions.length}개 (복수 정답 ${multi}개), 이미지 ${questions.reduce((n, q) => n + JSON.stringify(q).split('"img"').length - 1, 0)}개`);
if (errors.length) {
  console.error(`\n검증 오류 ${errors.length}건:\n` + errors.join("\n"));
  process.exit(1);
}
console.log("검증 통과");
