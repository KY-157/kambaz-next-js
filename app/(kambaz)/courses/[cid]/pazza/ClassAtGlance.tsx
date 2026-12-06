"use client";

import { useEffect, useState } from "react";
import { FaCheck } from "react-icons/fa6";
import * as client from "../../client";
import { isInstructorRole, type Post } from "./types";

export default function ClassAtAGlance({
    posts,
    courseId,
}: {
    posts: Post[];
    courseId: string;
}) {
    const [studentsEnrolled, setStudentsEnrolled] = useState(0);

    useEffect(() => {
        const fetchEnrolled = async () => {
            try {
                const users = await client.findUsersForCourse(courseId);
                setStudentsEnrolled(
                    users.filter((u: { role: string }) => u.role === "STUDENT").length
                );
            } catch {
                setStudentsEnrolled(0);
            }
        };
        if (courseId) fetchEnrolled();
    }, [courseId]);

    const unread = posts.filter((p) => p.unread).length;
    const unanswered = posts.filter(
        (p) => p.type === "QUESTION" && p.answers.length === 0
    ).length;
    const answers = posts.flatMap((p) => p.answers);
    const instructorResponses = answers.filter((a) => isInstructorRole(a.authorRole)).length;
    const studentResponses = answers.length - instructorResponses;

    const status = (count: number, none: string, some: string) => (
        <div className="flex items-center gap-3 py-1 font-semibold">
            <span
                className={`flex h-6 w-6 items-center justify-center rounded text-white ${
                    count === 0 ? "bg-green-500" : "bg-red-500"
                }`}
            >
                {count === 0 ? <FaCheck /> : count}
            </span>
            {count === 0 ? none : some}
        </div>
    );

    return (
        <div id="wd-class-at-a-glance">
            <h2 className="mb-3 text-2xl font-semibold text-gray-600">Class at a Glance</h2>
            <div className="flex flex-wrap justify-between gap-6 rounded border p-4">
                <div>
                    {status(unread, "no unread posts", unread === 1 ? "unread post" : "unread posts")}
                    {status(
                        unanswered,
                        "no unanswered questions",
                        unanswered === 1 ? "unanswered question" : "unanswered questions"
                    )}
                </div>
                <dl className="grid grid-cols-[auto_1fr] gap-x-3 text-sm">
                    <dd className="text-right font-semibold">{posts.length}</dd>
                    <dt>total posts</dt>
                    <dd className="text-right font-semibold">{instructorResponses}</dd>
                    <dt>instructors&apos; responses</dt>
                    <dd className="text-right font-semibold">{studentResponses}</dd>
                    <dt>students&apos; responses</dt>
                    <dd className="text-right font-semibold">{studentsEnrolled}</dd>
                    <dt>students enrolled</dt>
                </dl>
            </div>
        </div>
    );
}