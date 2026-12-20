
import { Client } from "@stomp/stompjs";

const WS_URL = import.meta.env.VITE_API_URL;

class NotificationService {
    client = null;

    connect(onNotification) {
        if (this.client?.active) {
            return;
        }

        this.client = new Client({
            brokerURL: WS_URL,
            reconnectDelay: 5000,

            onConnect: () => {
                console.log("Connected to notification WebSocket");

                this.client.subscribe("/topic/notifications", (message) => {
                    const notification = JSON.parse(message.body);
                    onNotification(notification);
                });
            },

            onStompError: (frame) => {
                console.error("STOMP error:", frame.headers["message"]);
            },

            onWebSocketError: (error) => {
                console.error("WebSocket error:", error);
            }
        });

        this.client.activate();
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

export default new NotificationWebSocketService();
