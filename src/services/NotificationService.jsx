import axios, { HttpStatusCode } from "axios";

const BASE_URL = import.meta.env.VITE_API_URL;
const NOTIFICATION_URL = `${BASE_URL}/notifications`;

const NotificationRequest = {
    async getPastNotifications(userId) {
        const response = await axios.get(`${NOTIFICATION_URL}/${userId}`, {withCredentials: true});
        const responseData = response.data;
        return responseData;
    }
};

export default NotificationRequest;
