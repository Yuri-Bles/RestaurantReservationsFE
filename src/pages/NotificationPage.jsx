import { useEffect, useState } from "react";
import NotificationWebSocketService from "../services/websockets/NotificationWebSocketService.jsx";
import NotificationService from "../services/NotificationService.jsx";
import UserService from "../services/UserService.jsx";
import "../styles/page.css";

export default function NotificationPage() {
    const [notifications, setNotifications] = useState([]);

    useEffect(() => 
    {
        async function initialize() {
            const currentUserData = await UserService.getCurrentUser();
            const currentUser = currentUserData.data.body;

            let destination = null;

            switch (currentUser.role) {
                case "ADMIN":
                    destination = "employees"; //Change in future
                    break;

                case "EMPLOYEE":
                    destination = "employees";
                    break;

                case "CUSTOMER":
                    destination = null;
                    break;

                default:
                    destination = null;
                    break;
            }

            const pastNotifications = await NotificationService.getPastNotifications(currentUser.id);
            setNotifications(pastNotifications);

            if (destination == null) {
                return;
            }

            NotificationWebSocketService.connect(onNotification, destination);
        }

        initialize();

        return () => {
            NotificationWebSocketService.disconnect();
        };
    }, []);

    function onNotification(notification) {
        setNotifications(previousNotifications => [ notification, ...previousNotifications ]);
    }

    return (
    <>
        <div className="page">
            <h1 className="title">Notification Page</h1>
            <table>
                <thead>
                    <tr>
                        <th>Sender</th>
                        <th>Message</th>
                        <th>Date and Time</th>
                    </tr>
                </thead>

                <tbody>
                    {[...notifications]
                        .sort((a, b) => b.id - a.id)
                        .map(notification => (
                            <tr key={notification.id}>

                            <td>{notification.senderName}</td>
                            <td>{notification.message}</td>
                            <td>
                                {new Date(notification.createdAt).toLocaleString("nl-NL", {
                                    day: "2-digit",
                                    month: "2-digit",
                                    year: "numeric",
                                    hour: "2-digit",
                                    minute: "2-digit",
                                    second: "2-digit"
                                })}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    </>
  )
}
