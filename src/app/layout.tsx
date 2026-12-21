import './style.css';
import type { Metadata } from 'next';
export const metadata:Metadata={title:'Krickillion — The rare answer wins',description:'Seven balls. Seven cricket questions. How deep can you dive?'};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}

