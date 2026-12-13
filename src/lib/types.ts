export type Block = { t: "text"; v: string } | { t: "img"; src: string };

export type Option = { key: string; blocks: Block[] };

export type Question = {
  id: string;
  num: number;
  label: string;
  stem: Block[];
  options: Option[];
  answer: string[];
};
