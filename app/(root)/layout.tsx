import { cn } from "@/lib/utils";
import { Footer } from "@/modules/home/footer";
import { Header } from "@/modules/home/header";
import { Metadata } from "next";

export const metadata: Metadata = {
    title: {
        template: "%s | Cortex",
        default: "Cortex",
    },
};
export default function HomeLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <>
            <Header />
            <div
                className={cn(
                    "pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,black_0%,black_65%,transparent_100%)]",
                    "[background-size:40px_40px]",
                    "[background-image:linear-gradient(to_right,#e4e4e7_1px,transparent_1px),linear-gradient(to_bottom,#e4e4e7_1px,transparent_1px)]",
                    "dark:[background-image:linear-gradient(to_right,#262626_1px,transparent_1px),linear-gradient(to_bottom,#262626_1px,transparent_1px)]",
                )}
            />
            <main className="z-20 relative w-full pt-0 ">{children}</main>
            <Footer />
        </>
    );
}
