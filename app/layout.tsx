import "./globals.css";
import type { ReactNode } from "react";
import BackdropRoot from "../components/BackdropRoot"; 

export const metadata = {
  title: "Meal Planner",
  description: "Family meal planner",
};

const themeInit = `
(function(){
  try{ var t=localStorage.getItem("theme"); if(t){ document.documentElement.setAttribute("data-theme", t); } }
  catch(e){}
})();
`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="tr" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
      </head>
      <body>   
        <BackdropRoot />
        <div style={{ position: "relative", zIndex: 1 }}>
          {children}
        </div>
      </body>
    </html>
  );
}
