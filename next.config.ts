import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 서버 없이 정적 파일(out/)만으로 배포한다. 중국 안팎 어느 호스팅으로도 옮길 수 있다.
  output: "export",
  trailingSlash: true,
  turbopack: {
    rules: { "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" } },
  },
};

export default nextConfig;
