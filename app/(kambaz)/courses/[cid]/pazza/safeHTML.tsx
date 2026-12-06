"use client";

import DOMPurify from "dompurify";

export default function SafeHtml({
    html,
    className = "",
}: {
    html: string;
    className?: string;
}) {
    return (
        <div
            className={`[&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 ${className}`}
            dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(html) }}
        />
    );
}