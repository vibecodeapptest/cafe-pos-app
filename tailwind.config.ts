import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: { extend: {
    colors: {
      brand: {50:"#FFF4EC",100:"#FFE6D5",200:"#FFC9A3",300:"#FFA26B",400:"#FF7A33",500:"#FC5A0A",600:"#E64A00",700:"#BF3D00"},
      tomato: {50:"#FFF0F0",100:"#FFE0E0",500:"#E23744",600:"#CB202D",700:"#A61B26"},
      leaf: {50:"#EEF9F0",100:"#D9F2DE",500:"#1FA855",600:"#128C3E",700:"#0E7232"},
      ink: "#1C1C28", cream: "#FFF9F2",
    },
    fontFamily: { sans: ["Inter","system-ui","-apple-system","Segoe UI","Roboto","sans-serif"] },
    boxShadow: {
      soft: "0 2px 12px rgba(28,28,40,.06), 0 12px 32px -12px rgba(252,90,10,.18)",
      card: "0 1px 4px rgba(28,28,40,.05), 0 16px 40px -16px rgba(28,28,40,.18)",
      pop: "0 10px 30px -8px rgba(252,90,10,.55)",
      bar: "0 -8px 30px rgba(28,28,40,.14)",
    },
  } },
  plugins: [],
};
export default config;
