"use client";

import { ReactNode } from "react";
import { useParams } from "next/navigation";
import PazzaNavigation from "./Navigation";
import { useCoursesStore } from "@/app/(kambaz)/store/coursesStore";
import { useAccountContext } from "@/app/(kambaz)/account/AccountContext";
import { isInstructorRole } from "./types";

export default function PazzaLayout({
    children,
}: Readonly<{
    children: ReactNode;
}>) {
    const { cid } = useParams();
    const courseId = typeof cid === "string" ? cid : "";
    const courses = useCoursesStore((state) => state.courses);
    const course = courses.find((c) => c._id === courseId );
    const { currentUser } = useAccountContext();
    const isInstructor = !!currentUser && isInstructorRole(currentUser.role);

    const userName = currentUser
        ? `${currentUser.firstName} ${currentUser.lastName}`
        : "";

    return (
        <div id="wd-pazza">
            <PazzaNavigation
                cid={courseId}
                courseLabel={course ? `${course.number} ${course.name}` : ""}
                userName={userName}
                isInstructor={isInstructor}
            />
            <div className="mt-3">
                {children}
            </div>
        </div>
    );
}