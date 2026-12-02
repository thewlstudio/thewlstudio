import { SITE_NAME, SITE_NAME_LINES } from "@/config/site";

export default function Footer() {
    return (
        <footer id="contact" className="bg-black text-white pt-32 pb-12 border-t border-white/10">
            <div className="container mx-auto px-6 lg:px-12 flex flex-col md:flex-row justify-between items-start md:items-end gap-8">
                <div className="space-y-4">
                    <p className="text-5xl md:text-8xl font-black uppercase tracking-tighter leading-[0.95]">
                        {SITE_NAME_LINES[0]}
                        <br />
                        {SITE_NAME_LINES[1]}
                    </p>
                    <p className="text-neutral-400 font-mono text-sm">
                        © {new Date().getFullYear()} {SITE_NAME}. All rights reserved.
                    </p>
                </div>

                <div className="md:text-right space-y-2 text-neutral-500 font-light">
                    <p className="text-xs tracking-wider">Designed &amp; Built for {SITE_NAME}</p>
                </div>
            </div>
        </footer>
    );
}
