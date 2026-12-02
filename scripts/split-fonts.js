import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fontSplit } from "cn-font-split";

const [source, output] = process.argv.slice(2);
const styles = [];

for (const weight of [400, 700]) {
  const directory = path.join(output, "subsets", String(weight));
  await rm(directory, { recursive: true, force: true });
  await mkdir(directory, { recursive: true });
  await fontSplit({
    input: path.join(source, `${weight}.ttf`),
    outDir: directory,
    css: {
      fontFamily: "寒蝉全圆体",
      fontWeight: String(weight),
      fontStyle: "normal",
      fontDisplay: "swap",
      compress: true,
    },
    renameOutputFont: "[hash:16].[ext]",
    testHtml: false,
    reporter: false,
  });
  const css = await readFile(path.join(directory, "result.css"), "utf8");
  styles.push(css.replaceAll("url(\"./", `url("./subsets/${weight}/`));
}

await writeFile(path.join(output, "result.css"), styles.join("\n"));
