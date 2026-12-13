import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // S3 + CloudFront 에 올릴 정적 사이트로 빌드 (out/)
  output: "export",
  // /exam -> /exam/index.html 로 생성해 S3 객체 경로와 맞춘다
  trailingSlash: true,
  // cacheComponents 는 정적 export 와 아직 함께 쓸 수 없다
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
