"use client";
import { useEffect, useState } from "react";
import { FaPlus } from "react-icons/fa";
import * as client from "../../(kambaz)/account/client";
import PeopleDetails from "../../(kambaz)/courses/[cid]/people/Details";

type User = {
    _id: string;
    firstName: string;
    lastName: string;
    username: string;
    role: string;
    email: string;
};

export default function Users() {
    const [users, setUsers] = useState<User[]>([]);
    const [role, setRole] = useState("");
    const [name, setName] = useState("");
    const [showDetails, setShowDetails] = useState(false);
    const [showUserId, setShowUserId] = useState<string | null>(null);

    const fetchUsers = async () => {
        setUsers(await client.findAllUsers());
    };
    useEffect(() => {
        void fetchUsers();
    }, []);

    const filterUsersByRole = async (role: string) => {
        setRole(role);
        setName("");
        setUsers(role ? await client.findUsersByRole(role) : await client.findAllUsers());
    };

    const filterUsersByName = async (name: string) => {
        setName(name);
        setRole("");
        setUsers(name ? await client.findUsersByPartialName(name) : await client.findAllUsers());
    };

    const createUser = async () => {
        const user = await client.createUser({
            firstName: "New",
            lastName: `User ${users.length + 1}`,
            username: `newuser${Date.now()}`,
            password: "password123",
            email: "new@user.com",
            section: "S101",
            role: "STUDENT",
        });
        setUsers([...users, user]);
    };

    return (
        <div id="wd-lab6-users">
            <h3>Users</h3>
            <button onClick={createUser} className="me-2 mb-2 rounded bg-red-600 px-3 py-1.5 text-sm text-white"
                id="wd-add-user">
                <FaPlus className="me-1" /> Users
            </button>
            <input value={name} placeholder="Search people"
                onChange={(e) => void filterUsersByName(e.target.value)}
                className="me-2 mb-2 w-1/4 rounded border border-neutral-300 px-2 py-1" />
            <select value={role} onChange={(e) => void filterUsersByRole(e.target.value)}
                className="mb-2 w-1/4 rounded border border-neutral-300 px-2 py-1">
                <option value="">All Roles</option>
                <option value="STUDENT">Students</option>
                <option value="TA">Assistants</option>
                <option value="FACULTY">Faculty</option>
                <option value="ADMIN">Administrators</option>
            </select>
            {showDetails && (
                <PeopleDetails uid={showUserId} onClose={() => {
                    setShowDetails(false);
                    void fetchUsers();
                }} />
            )}
            <table className="w-full border-collapse text-left text-sm">
                <thead>
                    <tr className="border-b border-neutral-300">
                        <th className="p-2">Name</th>
                        <th className="p-2">Role</th>
                        <th className="p-2">Email</th>
                    </tr>
                </thead>
                <tbody>
                    {users.map((user) => (
                        <tr key={user._id} className="odd:bg-neutral-50">
                            <td className="p-2 text-nowrap">
                                <button type="button"
                                    className="wd-full-name cursor-pointer text-decoration-none"
                                    onClick={() => {
                                        setShowUserId(user._id);
                                        setShowDetails(true);
                                    }}>
                                    {user.firstName} {user.lastName}
                                </button>
                            </td>
                            <td className="wd-role p-2">{user.role}</td>
                            <td className="wd-email p-2">{user.email}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
            <hr />
        </div>
    );
}
