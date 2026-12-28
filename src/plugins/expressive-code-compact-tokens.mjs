const docTokenMaps = new WeakMap();

function compactNode(node, tokenMap, addedRules) {
	if (!node || typeof node !== "object") return;
	if (node.type === "element" && node.tagName === "span") {
		const props = node.properties;
		const style = props?.style;
		if (
			typeof style === "string" &&
			style.startsWith("--") &&
			!props.className
		) {
			let className = tokenMap.get(style);
			if (!className) {
				className = `et${tokenMap.size}`;
				tokenMap.set(style, className);
				addedRules.push(`.expressive-code .${className}{${style}}`);
			}
			delete props.style;
			props.className = [className];
			return;
		}
	}
	if (Array.isArray(node.children)) {
		for (const child of node.children) {
			compactNode(child, tokenMap, addedRules);
		}
	}
}

/**
 * 将 Expressive Code 语法高亮 token 上重复的内联 style="--0:...;--1:..."
 * 去重提取为短 class（et0, et1, ...），显著减小长代码文章的 HTML 体积。
 */
export function pluginCompactTokenStyles() {
	return {
		name: "Compact Token Styles",
		hooks: {
			postprocessRenderedBlockGroup({ renderData, renderedGroupContents }) {
				const docKey =
					renderedGroupContents[0]?.codeBlock?.parentDocument ?? renderData;
				let tokenMap = docTokenMaps.get(docKey);
				if (!tokenMap) {
					tokenMap = new Map();
					docTokenMaps.set(docKey, tokenMap);
				}

				const addedRules = [];
				compactNode(renderData.groupAst, tokenMap, addedRules);

				if (addedRules.length > 0 && Array.isArray(renderData.groupAst.children)) {
					renderData.groupAst.children.unshift({
						type: "element",
						tagName: "style",
						properties: {},
						children: [{ type: "text", value: addedRules.join("") }],
					});
				}
			},
		},
	};
}
