import axios from "axios";
const axiosWithCredentials = axios.create({ withCredentials: true });
const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
const COURSES_API = `${HTTP_SERVER}/api/courses`;
const USERS_API = `${HTTP_SERVER}/api/users`;
const MODULES_API = `${HTTP_SERVER}/api/modules`;
const ASSIGNMENTS_API = `${HTTP_SERVER}/api/assignments`;
const PAZZA_API = `${HTTP_SERVER}/api/pazza`;
const PAZZA_FOLDERS_API = `${HTTP_SERVER}/api/pazza/folders`;
export const fetchAllCourses = async () => {
    const { data } = await axios.get(COURSES_API);
    return data;
};
export const findCourseById = async (courseId: string) => {
    const { data } = await axios.get(`${COURSES_API}/${courseId}`);
    return data;
};
export const findMyCourses = async () => {
    const { data } = await axiosWithCredentials.get(`${USERS_API}/current/courses`);
    return data;
};
export const createCourse = async (course: unknown) => {
    const { data } = await axiosWithCredentials.post(
        `${USERS_API}/current/courses`,
        course,
    );
    return data;
};
export const deleteCourse = async (courseId: string) => {
    const { data } = await axios.delete(`${COURSES_API}/${courseId}`);
    return data;
};
export const updateCourse = async (course: { _id: string }) => {
    const { data } = await axios.put(`${COURSES_API}/${course._id}`, course);
    return data;
};
export const findModulesForCourse = async (courseId: string) => {
    const response = await axios.get(`${COURSES_API}/${courseId}/modules`);
    return response.data;
};
export const createModuleForCourse = async (courseId: string, module: unknown) => {
    const response = await axios.post(`${COURSES_API}/${courseId}/modules`, module);
    return response.data;
};
export const deleteModule = async (moduleId: string) => {
    const response = await axios.delete(`${MODULES_API}/${moduleId}`);
    return response.data;
};
export const updateModule = async (module: { _id: string }) => {
    const { data } = await axios.put(`${MODULES_API}/${module._id}`, module);
    return data;
};
export const findAssignmentsForCourse = async (courseId: string) => {
    const { data } = await axios.get(`${COURSES_API}/${courseId}/assignments`);
    return data;
};
export const createAssignmentForCourse = async (courseId: string, assignment: unknown) => {
    const { data } = await axios.post(
        `${COURSES_API}/${courseId}/assignments`,
        assignment,
    );
    return data;
};
export const updateAssignment = async (assignment: { _id: string }) => {
    const { data } = await axios.put(`${ASSIGNMENTS_API}/${assignment._id}`, assignment);
    return data;
};
export const deleteAssignment = async (assignmentId: string) => {
    const { data } = await axios.delete(`${ASSIGNMENTS_API}/${assignmentId}`);
    return data;
};
export const findEnrollmentsForUser = async (userId: string) => {
    const { data } = await axiosWithCredentials.get(`${USERS_API}/${userId}/enrollments`);
    return data;
};
export const enrollIntoCourse = async (userId: string, courseId: string) => {
    const { data } = await axiosWithCredentials.post(`${USERS_API}/${userId}/enrollments/${courseId}`);
    return data;
};
export const unenrollFromCourse = async (userId: string, courseId: string) => {
    const { data } = await axiosWithCredentials.delete(`${USERS_API}/${userId}/enrollments/${courseId}`);
    return data;
};
export const findUsersForCourse = async (courseId: string) => {
    const response = await axios.get(`${COURSES_API}/${courseId}/users`);
    return response.data;
};
export const findPazzaPostsForCourse = async (courseId: string) => {
    const { data } = await axiosWithCredentials.get(`${COURSES_API}/${courseId}/pazza/posts`);
    return data;
};
export const createPazzaPost = async (courseId: string, post: unknown) => {
    const { data } = await axiosWithCredentials.post(`${COURSES_API}/${courseId}/pazza/posts`, post);
    return data;
};
export const recordPazzaPostView = async (postId: string) => {
    const { data } = await axiosWithCredentials.post(`${PAZZA_API}/posts/${postId}/view`);
    return data;
};
export const updatePazzaPost = async (postId: string, updates: unknown) => {
    const { data } = await axiosWithCredentials.put(`${PAZZA_API}/posts/${postId}`, updates);
    return data;
};
export const deletePazzaPost = async (postId: string) => {
    const { data } = await axiosWithCredentials.delete(`${PAZZA_API}/posts/${postId}`);
    return data;
};
export const addPazzaAnswer = async (postId: string, content: string) => {
    const { data } = await axiosWithCredentials.post(`${PAZZA_API}/posts/${postId}/answers`, { content });
    return data;
};
export const updatePazzaAnswer = async (postId: string, answerId: string, content: string) => {
    const { data } = await axiosWithCredentials.put(`${PAZZA_API}/posts/${postId}/answers/${answerId}`, { content });
    return data;
};
export const deletePazzaAnswer = async (postId: string, answerId: string) => {
    const { data } = await axiosWithCredentials.delete(`${PAZZA_API}/posts/${postId}/answers/${answerId}`);
    return data;
};
export const addPazzaFollowup = async (postId: string, text: string, parentId: string | null) => {
    const { data } = await axiosWithCredentials.post(`${PAZZA_API}/posts/${postId}/followups`, { text, parentId });
    return data;
};
export const updatePazzaFollowup = async (postId: string, followupId: string, text: string) => {
    const { data } = await axiosWithCredentials.put(`${PAZZA_API}/posts/${postId}/followups/${followupId}`, { text });
    return data;
};
export const setPazzaFollowupResolved = async (postId: string, followupId: string, resolved: boolean) => {
    const { data } = await axiosWithCredentials.put(`${PAZZA_API}/posts/${postId}/followups/${followupId}/resolved`, { resolved });
    return data;
};
export const deletePazzaFollowup = async (postId: string, followupId: string) => {
    const { data } = await axiosWithCredentials.delete(`${PAZZA_API}/posts/${postId}/followups/${followupId}`);
    return data;
};
export const findPazzaFolders = async (courseId: string) => {
    const { data } = await axiosWithCredentials.get(`${COURSES_API}/${courseId}/pazza/folders`);
    return data;
};
export const createPazzaFolder = async (courseId: string, name: string) => {
    const { data } = await axiosWithCredentials.post(`${COURSES_API}/${courseId}/pazza/folders`, { name });
    return data;
};
export const renamePazzaFolder = async (folderId: string, name: string) => {
    const { data } = await axiosWithCredentials.put(`${PAZZA_FOLDERS_API}/${folderId}`, { name });
    return data;
};
export const deletePazzaFolders = async (courseId: string, ids: string[]) => {
    await axiosWithCredentials.post(`${COURSES_API}/${courseId}/pazza/folders/delete`, { ids });
};