import nextVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

const eslintConfig = [
  { ignores: [".next/**", "out/**", "android/**", "mobile/**", "widget-app/**", ".tools/**", "next-env.d.ts"] },
  ...nextVitals,
  ...nextTypescript,
];

export default eslintConfig;
