import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        cream:"#F5F0E6", bamboo:"#C49A62", forest:"#243B30",
        terracotta:"#B86B4B", charcoal:"#252525", softwhite:"#FFFFFF"
      },
      fontFamily: { display:["Georgia","serif"], body:["'Segoe UI'","'Noto Sans Bengali'","sans-serif"] }
    }
  },
  plugins: []
};
export default config;