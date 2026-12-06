"use client";

import { FaCaretLeft, FaCaretRight } from "react-icons/fa6";
import { postGrouping } from "./postGrouping";
import PostListItem from "./postListItem";
import type { Post } from "./types";

export default function PostsSidebar({
    posts,
    visible,
    onToggle,
    search,
    onSearch,
    onNewPost,
    selectedPostId,
    onSelectPost,
}: {
    posts: Post[];
    visible: boolean;
    onToggle: () => void;
    search: string;
    onSearch: (value: string) => void;
    onNewPost: () => void;
    selectedPostId: string | null;
    onSelectPost: (id: string) => void;
}) {
    const groups = postGrouping(posts);

    return (
        <aside
            id="wd-pazza-posts-sidebar"
            className={`${visible ? "w-[360px]" : "w-10"} shrink-0 border-r`}
        >
            <div className="border-b p-2">
                <button type="button" id="wd-toggle-posts-sidebar" onClick={onToggle}>
                    {visible ? <FaCaretLeft /> : <FaCaretRight />}
                </button>
            </div>
            {visible && (
                <>
                    <div className="flex gap-2 border-b p-2">
                        <button
                            type="button"
                            id="wd-new-post-btn"
                            onClick={onNewPost}
                            className="rounded bg-blue-600 px-3 py-1 text-white"
                        >
                            New Post
                        </button>
                        <input
                            id="wd-search-posts"
                            value={search}
                            onChange={(e) => onSearch(e.target.value)}
                            placeholder="Search or add a post..."
                            className="min-w-0 flex-1 rounded border px-2"
                        />
                    </div>
                    {groups.map((g) => (
                        <details key={g.label} open>
                            <summary className="cursor-pointer bg-gray-200 px-3 py-1 text-sm font-semibold uppercase">
                                {g.label}
                            </summary>
                            {g.posts.map((p) => (
                                <PostListItem 
                                    key={p._id} 
                                    post={p}
                                    selected={p._id === selectedPostId}
                                    onClick={() => onSelectPost(p._id)} 
                                />
                            ))}
                        </details>
                    ))}
                </>
            )}
        </aside>
    );
}