import type { Post } from "./types";
import { isInstructorRole } from "./types";
import { stripHtml } from "./utils";

export default function PostListItem({
    post,
    selected,
    onClick,
}: {
    post: Post;
    selected: boolean;
    onClick: () => void;
}) {
    const time = new Date(post.createdAt).toLocaleTimeString([], {
        hour: "numeric",
        minute: "2-digit",
    });
    return (
        <div
            onClick={onClick}
            className={`cursor-pointer border-b px-3 py-2 ${
                selected ? "bg-yellow-100" : "hover:bg-gray-50"
            }`}
        >
            <div className="flex items-baseline justify-between gap-2">
                <span className="truncate font-bold">{post.summary}</span>
                <span className="shrink-0 text-xs text-gray-500">{time}</span>
            </div>
            <div className="text-xs font-semibold text-gray-600">
                {isInstructorRole(post.authorRole) ? "Instructor" : "Student"}
            </div>
            <p className="line-clamp-2 text-sm text-gray-600">
                {stripHtml(post.details)}
            </p>
        </div>
    );
}