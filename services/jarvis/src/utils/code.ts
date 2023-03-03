export interface CodeBlock {
  lang: string;
  content: string;
}

export const extractCodeBlocks = (text: string): CodeBlock[] => {
  const blocks: CodeBlock[] = [];

  const regexp = /```[^`]*```/gim;
  let match: RegExpExecArray | null;

  while ((match = regexp.exec(text))) {
    const text = match[0];
    const langMatches = /```(.*)\n/im.exec(text);
    if (langMatches == null) {
      throw new Error("Invalid block code");
    }
    const lang = langMatches[1];
    const content = text
      .replace(/```.*\n/, "")
      .replace(/```/, "")
      .trim();
    const block = { lang, content } as CodeBlock;
    blocks.push(block);
  }

  return blocks;
};
