"use client";

import * as client from "../../client";
import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import FolderFilters from "./FolderFilters";
import PostsSidebar from "./postSidebar";
import type { PazzaFolder, Post } from "./types";
import { stripHtml } from "./utils";
import NewPostScreen from "./newPost";
import { useCoursesStore } from "@/app/(kambaz)/store/coursesStore";
import PostView from "./postView";
import Answers from "./Answers";
import Followups from "./Followups";
import ClassAtAGlance from "./ClassAtGlance";

export default function Pazza() {
    const { cid } = useParams();
    const courseId = typeof cid === "string" ? cid : "";

    const [posts, setPosts] = useState<Post[]>([]);                 // new: the fetched posts
    const [selectedFolder, setSelectedFolder] = useState<string | null>(null);
    const [sidebarVisible, setSidebarVisible] = useState(true);
    const [search, setSearch] = useState("");
    const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
    const [create, setCreate] = useState(false);
    const [folders, setFolders] = useState<PazzaFolder[]>([]);

    const course = useCoursesStore((state) => state.courses.find((c) => c._id === courseId));

    const fetchPosts = useCallback(async () => {
        try {
            setPosts(await client.findPazzaPostsForCourse(courseId));
        } catch {
            setPosts([]);
        }
    }, [courseId]);

    useEffect(() => {
        if (courseId) fetchPosts();
    }, [courseId, fetchPosts]);

    const query = search.trim().toLowerCase();
    const visiblePosts = posts                                       
        .filter((p) => !selectedFolder || p.folders.includes(selectedFolder))
        .filter(
            (p) =>
                !query ||
                p.summary.toLowerCase().includes(query) ||
                stripHtml(p.details).toLowerCase().includes(query)
        );

    const selectedPost = posts.find((p) => p._id === selectedPostId);

    useEffect(() => {
        const fetchFolders = async () => {
            try {
                setFolders(await client.findPazzaFolders(courseId));
            } catch {
                setFolders([]);
            }
        };
        if (courseId) fetchFolders();
    }, [courseId]);

    const folderNames = folders.map((f) => f.name);

    const selectPost = async (id: string) => {
        setSelectedPostId(id);
        setCreate(false);
        const post = posts.find((p) => p._id === id);
        if (post?.unread) {
            try {
                await client.recordPazzaPostView(id);
                setPosts((current) =>
                    current.map((p) =>
                        p._id === id ? { ...p, unread: false, viewCount: p.viewCount + 1 } : p
                    )
                );
            } catch(error) {
                console.error("could not record post view", error);
            }
        }
    };

    const replacePost = (updated: Post) =>
        setPosts((current) => current.map((p) => (p._id === updated._id ? updated : p)));

    return (
        <div id="wd-pazza">
            <FolderFilters selected={selectedFolder} onSelect={setSelectedFolder} folders={folderNames} />
            <div className="flex">
                <PostsSidebar
                    posts={visiblePosts}
                    visible={sidebarVisible}
                    onToggle={() => setSidebarVisible((v) => !v)}
                    search={search}
                    onSearch={setSearch}
                    onNewPost={() => {
                        setSelectedPostId(null);
                        setCreate(true);
                    }}
                    selectedPostId={selectedPostId}
                    onSelectPost={selectPost}
                />
                <section id="wd-pazza-post-screen" className="min-w-0 flex-1 p-4">
                    {create ? (
                        <NewPostScreen
                            courseId={courseId}
                            courseNumber={course?.number ?? ""}
                            onCancel={() => setCreate(false)}
                            onCreated={(post) => {
                                setPosts((current) => [post, ...current]);
                                setSelectedPostId(post._id);
                                setCreate(false);
                            }}
                            folderNames={folderNames}
                        />
                    ) : selectedPost ? (
                        <div className="space-y-4">
                            <PostView
                                key={selectedPost._id}
                                post={selectedPost}
                                onUpdated={replacePost}
                                onDeleted={(id) => {
                                    setPosts((current) => current.filter((p) => p._id !== id));
                                    setSelectedPostId(null);
                                }}
                                folderNames={folderNames}
                            />
                            <Answers key={`answers-${selectedPost._id}`} post={selectedPost} onUpdated={replacePost} />
                            <Followups key={`followups-${selectedPost._id}`} post={selectedPost} onUpdated={replacePost} />
                        </div>
                    ) : (
                        <ClassAtAGlance posts={posts} courseId={courseId} />
                    )}
                </section>
            </div>
        </div>
    );
}