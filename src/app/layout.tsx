import "@fontsource-variable/manrope";
import "./globals.css";
export const metadata = {
  title: "Сканеда — питание и активность",
  description: "Планируйте меню, покупки и тренировки на неделю.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}
