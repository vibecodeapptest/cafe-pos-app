import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: { extend: {
    colors: {
      // Unique identity: deep teal primary + marigold accent on cream.
      // Deliberately distinct from Swiggy orange, Zomato red and Blinkit yellow.
      brand: {50:"#EAF5F1",100:"#D3EBE2",200:"#A8D6C6",300:"#73B8A1",400:"#3E957B",500:"#17755D",600:"#0E5E4A",700:"#0A4A3B",800:"#07382D"},
      accent: {50:"#FFF7E0",100:"#FEEBB8",200:"#FBD36F",300:"#F8BE3A",400:"#F5AE1E",500:"#F2A007",600:"#D98A00",700:"#B46F00"},
      // Semantic only: errors, unattended alerts, non-veg mark, Zomato channel pill.
      tomato: {50:"#FFF0F0",100:"#FFE0E0",500:"#E23744",600:"#CB202D",700:"#A61B26"},
      // Semantic only: veg mark, paid/done success.
      leaf: {50:"#EEF9F0",100:"#D9F2DE",500:"#1FA855",600:"#128C3E",700:"#0E7232"},
      ink: "#14231F", cream: "#FFF9F0",
    },
    fontFamily: { sans: ["Inter","system-ui","-apple-system","Segoe UI","Roboto","sans-serif"] },
    boxShadow: {
      soft: "0 2px 12px rgba(20,35,31,.06), 0 12px 32px -12px rgba(14,94,74,.20)",
      card: "0 1px 4px rgba(20,35,31,.05), 0 16px 40px -16px rgba(20,35,31,.18)",
      pop: "0 10px 30px -8px rgba(14,94,74,.55)",
      accent: "0 10px 30px -8px rgba(242,160,7,.55)",
      bar: "0 -8px 30px rgba(20,35,31,.16)",
    },
  } },
  plugins: [],
};
export default config;
