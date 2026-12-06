export type PazzaFolder = {
    _id: string;
    course: string;
    name: string;
    position: number;
};

export type Followup = {
    _id: string;
    parentId: string | null;
    author: string;
    authorName: string;
    authorRole: string;
    text: string;
    resolved: boolean;
    createdAt: string;
    updatedAt: string;
};

export type Answer = {
    _id: string;
    author: string;
    authorName: string;
    authorRole: string;
    content: string;
    createdAt: string;
    updatedAt: string;
};

export type Post = {
    _id: string;
    course: string;
    author: string;
    authorName: string;
    authorRole: string;
    type: "QUESTION" | "NOTE";
    summary: string;
    details: string;
    folders: string[];
    visibility: "CLASS" | "USERS";
    toInstructors: boolean;
    answers: Answer[];
    followups: Followup[];
    visibleTo: string[];
    viewCount: number;
    unread: boolean;
    createdAt: string;
    updatedAt: string;
};

// Keep in sync with INSTRUCTOR_ROLES on the server (Kambaz/Pazza/dao.ts).
export const isInstructorRole = (role: string) =>
    ["FACULTY", "TA", "ADMIN"].includes(role);