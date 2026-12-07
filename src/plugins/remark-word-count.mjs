// biome-ignore lint/suspicious/noShadowRestrictedNames: <toString from mdast-util-to-string>
import { toString } from "mdast-util-to-string";

// Count each CJK character in these ranges separately and skip punctuation immediately after it.
const wordPattern =
	/[\u3040-\u309f\u4e00-\u9fff\uac00-\ud7a3][ \t\n\r\x21-\x2f\x3a-\x40\x5b-\x60\x7b-\x7e\u3000-\u303f\uff00-\uffef]*|[^ \t\n\r\u3040-\u309f\u4e00-\u9fff\uac00-\ud7a3]+/g;

export function remarkWordCount() {
	return (tree, { data }) => {
		data.astro.frontmatter.words = toString(tree).match(wordPattern)?.length ?? 0;
	};
}
