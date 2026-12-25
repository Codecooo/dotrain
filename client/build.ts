import tailwind from "bun-plugin-tailwind";

const isProd = process.env.NODE_ENV === "production";

const result = await Bun.build({
  entrypoints: ["./src/index.html"],
  outdir: "./dist",
  publicPath: "/",
  plugins: [tailwind],
  minify: isProd,
  sourcemap: isProd ? "none" : "linked",
});

if (!result.success) {
  console.error("Build failed:", result.logs);
  process.exit(1);
}

console.log(`Built ${result.outputs.length} files to ./dist`);
