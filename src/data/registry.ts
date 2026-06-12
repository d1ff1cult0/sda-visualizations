import type { ChapterContent } from "@/lib/types";
import { ch1 } from "@/data/ch1";
import { ch2 } from "@/data/ch2";
import { ch3 } from "@/data/ch3";
import { ch4 } from "@/data/ch4";
import { ch5 } from "@/data/ch5";
import { ch6 } from "@/data/ch6";
import { ch7 } from "@/data/ch7";

const REGISTRY: Record<string, ChapterContent> = {
  univariate: ch1,
  bivariate: ch2,
  multivariate: ch3,
  pca: ch4,
  clustering: ch5,
  regression: ch6,
  "model-building": ch7,
};

export function getChapterContent(slug: string): ChapterContent | undefined {
  return REGISTRY[slug];
}
