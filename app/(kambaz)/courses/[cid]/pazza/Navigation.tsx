"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FaCircleUser } from "react-icons/fa6";

const TABS = [
    { segment: "", label: "Q & A" },
    { segment: "resources", label: "Resources" },
    { segment: "statistics", label: "Statistics" },
    { segment: "manage", label: "Manage Class" },
] as const;

export default function PazzaNavigation({
    cid,
    courseLabel,
    userName,
    isInstructor,
}: {
    cid: string;
    courseLabel: string;
    userName: string;
    isInstructor: boolean;
}) {
    const pathname = usePathname() ?? "";

    return (
        <nav
            id="wd-pazza-navigation"
            className="sticky top-0 z-10 flex items-center gap-6 bg-blue-600 px-4 py-2 text-white"
        >
            <span className="text-xl font-semibold">pazza</span>
            <span className="text-sm">{courseLabel}</span>
            <div className="flex gap-4 text-sm">
                {TABS.filter((t) => t.segment !== "manage" || isInstructor).map(({ segment, label }) => {
                    const base = `/courses/${cid}/pazza`;
                    const href = segment ? `${base}/${segment}` : base;
                    const active = segment
                        ? pathname.startsWith(href)
                        : pathname === base;
                    return (
                        <Link
                            key={segment}
                            href={href}
                            className={
                                active 
                                    ? "text-white! underline! font-bold" 
                                    : "text-white! no-underline! hover:text-white! hover:no-underline!"}
                        >
                            {label}
                        </Link>
                    );
                })}
            </div>
            <span className="ml-auto flex items-center gap-2 text-sm">
                <FaCircleUser className="text-lg" />
                {userName}
            </span>
        </nav>
    );
}