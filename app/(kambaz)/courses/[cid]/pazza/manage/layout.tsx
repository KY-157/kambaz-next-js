"use client";

import { ReactNode, useEffect } from "react";
import Link from "next/link";
import { useParams, usePathname, useRouter } from "next/navigation";
import { useAccountContext } from "@/app/(kambaz)/account/AccountContext";
import { isInstructorRole } from "../types";

const MANAGE_TABS = [
    { segment: "", label: "General Settings", enabled: true },
    { segment: "qa", label: "Customize Q&A", enabled: false },
    { segment: "folders", label: "Manage Folders", enabled: true },
    { segment: "enrollment", label: "Manage Enrollment", enabled: false },
    { segment: "groups", label: "Create Groups", enabled: false },
    { segment: "course-page", label: "Customize Course Page", enabled: false },
    { segment: "network", label: "Piazza Network Settings", enabled: false },
] as const;

export default function ManageLayout({ children }: { children: ReactNode }) {
    const { cid } = useParams();
    const courseId = typeof cid === "string" ? cid : "";
    const pathname = usePathname() ?? "";
    const router = useRouter();
    const { currentUser } = useAccountContext();
    const allowed = !!currentUser && isInstructorRole(currentUser.role);

    useEffect(() => {
        if (!allowed) router.replace(`/courses/${courseId}/pazza`);
    }, [allowed, courseId, router]);

    if (!allowed) return null;

    const base = `/courses/${courseId}/pazza/manage`;
    return (
        <div id="wd-pazza-manage">
            <div className="flex border-b bg-gray-100 text-sm">
                {MANAGE_TABS.map(({ segment, label, enabled }) => {
                    const href = segment ? `${base}/${segment}` : base;
                    const active = segment ? pathname.startsWith(href) : pathname === base;
                    if (!enabled) {
                        return (
                            <span key={label} className="px-4 py-2 text-gray-500">
                                {label}
                            </span>
                        );
                    }
                    return (
                        <Link
                            key={label}
                            href={href}
                            className={`px-4 py-2 ${active ? "bg-white font-bold" : ""}`}
                        >
                            {label}
                        </Link>
                    );
                })}
            </div>
            <div className="p-4">{children}</div>
        </div>
    );
}