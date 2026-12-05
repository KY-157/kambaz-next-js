"use client";
import { useState } from "react";
import axios from "axios";

const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;

export default function Connection() {
    const [status, setStatus] = useState("Click to read the connection status.");

    const readStatus = async () => {
        try {
            const { data } = await axios.get(`${HTTP_SERVER}/lab6/connection-status`);
            setStatus(typeof data === "string" ? data : JSON.stringify(data));
        } catch (error: any) {
            setStatus(`Error: ${error.message}`);
        }
    };

    return (
        <div id="wd-connection">
            <h3>MongoDB connection</h3>
            <p>
                Students set <code>DATABASE_CONNECTION_STRING</code> on Express.
                This demo checks the server's database connection status.
            </p>
            <button id="wd-read-connection-status" 
                className="me-2 rounded bg-blue-600 px-3 py-1.5 text-center text-sm font-medium text-white"
                onClick={readStatus}
            >
                Read connection status
            </button>
            <pre id="wd-connection-status">{status}</pre>
            <hr />
        </div>
    );
}
