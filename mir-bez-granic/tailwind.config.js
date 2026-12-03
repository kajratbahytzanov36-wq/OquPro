/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx}", "./components/**/*.{js,jsx}"],
  theme: { extend: {
    colors: { brand: { 50:"#eff8ff",100:"#dcefff",500:"#3184d6",600:"#236db7",700:"#1b568f" }, mint:"#20b8a7", lilac:"#8b6bd6" },
    boxShadow: { soft:"0 12px 35px rgba(39,91,140,.09)" },
    borderRadius: { "2xl":"1.25rem" }
  }},
  plugins: []
};