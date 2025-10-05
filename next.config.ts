import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  sassOptions: {
    additionalData: `
      @import "./src/styles/variables.scss";
      @import "./src/styles/mixins.scss";
      @import "./src/styles/typography.scss";
    `,
  },
};

export default nextConfig;
