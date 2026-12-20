import { Client } from "@stomp/stompjs";
import axios from "axios";

const WS_URL = import.meta.env.VITE_WS_URL;
const API_URL = import.meta.env.VITE_API_URL;

let connecting = false;

function getCsrfToken() {
    const cookie = document.cookie
        .split("; ")
        .find(row => row.startsWith("XSRF-TOKEN="));

    return cookie
        ? decodeURIComponent(cookie.slice("XSRF-TOKEN=".length))
        : null;
}

class NotificationService {
    client = null;

    async connect(onNotification) {
        if (this.client?.active || this.connecting) {
            return;
        }

        this.connecting = true;

        try {
            const response = await axios.get(
                `${API_URL}/csrf`,
                { withCredentials: true }
            );

            const csrfToken = response.data.token;
            const csrfHeaderName = response.data.headerName;

            this.client = new Client({
                brokerURL: WS_URL,
                reconnectDelay: 5000,

                connectHeaders: {
                    [csrfHeaderName]: csrfToken
                },

                onConnect: () => {
                    console.log("Connected to notification WebSocket");

                    this.client.subscribe(
                        "/topic/notifications/employees",
                        message => {
                            const notification = JSON.parse(message.body);

                            if (onNotification) {
                                onNotification(notification);
                            }
                        }
                    );
                },

                onStompError: frame => {
                    console.error("STOMP error:", frame.headers);
                    console.error("STOMP error body:", frame.body);
                },

                onWebSocketError: error => {
                    console.error("WebSocket error:", error);
                }
            });

            this.client.activate();
        } finally {
            this.connecting = false;
        }
    }

    sendNotification(request) {
        if (!this.client?.connected) {
            console.error("WebSocket is not connected");
            return;
        }

        this.client.publish({
            destination: "/app/notifications",
            body: JSON.stringify(request)
        });
    }

    disconnect() {
        this.client?.deactivate();
        this.client = null;
    }
}

export default new NotificationService();