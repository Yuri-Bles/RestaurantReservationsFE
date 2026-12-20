import { useEffect, useState } from "react";
import { useNavigate } from 'react-router-dom';
import ErrorMessage from "../components/ErrorMessage.jsx";
import TableService from "../services/TableService.jsx";
import NotificationWebSocketService from "../services/websockets/NotificationWebSocketService.jsx";
import UserService from "../services/UserService.jsx";
import "../styles/page.css";

export default function AddTableForm() {
    const [tableNumber, setTableNumber] = useState("");
    const [tableNumberError, setTableNumberError] = useState("");
    const [tableCapacity, setTableCapacity] = useState(1);
    const [capacityError, setCapacityError] = useState("");
    const [tableStatus, setTableStatus] = useState("ACTIVE");
    const [statusError, setStatusError] = useState("");
    const [submitError, setSubmitError] = useState("");
    
    const statusOptions = [
        { value: "ACTIVE", label: "ACTIVE" },
        { value: "INACTIVE", label: "INACTIVE" }
    ];
    
    const navigate = useNavigate();

    useEffect(() => 
    {
        NotificationWebSocketService.connect(null);

        return () => {
            NotificationWebSocketService.disconnect();
        };
    }, []);

    const addTable = async () => {
        setTableNumberError("");
        setCapacityError("");
        setStatusError("");
        setSubmitError("");

        let hasError = false;

        if (!tableNumber.trim()) {
            setTableNumberError("Table number is required.");
            hasError = true;
        }

        if (!tableCapacity || tableCapacity < 1 || tableCapacity > 20) {
            setCapacityError("Capacity must be between 1 and 20.");
            hasError = true;
        }

        if (!tableStatus) {
            setStatusError("Please select a status.");
            hasError = true;
        }

        if (hasError) {
            return;
        }

        const table = {
            tableNumber: tableNumber.trim(),
            capacity: Number(tableCapacity),
            status: tableStatus
        };

        let response = null;

        try {
            response = await TableService.createTable(table);

            if (response === null) { 
                setSubmitError(`Something went wrong internally, try again later`);
                return;
            }
            else if (response.status != 201) {
                setSubmitError(`Something went wrong internally, try again later. ${response.status}: ${response.data.message}`);
                return;
            }

            const userResponse = await UserService.getCurrentUser();
            const currentUser = userResponse.data.body;

            NotificationWebSocketService.sendNotification({
                senderId: currentUser.id,
                recipientRole: "EMPLOYEE",
                message: `Table ${table.tableNumber} has been created.`
            });

            navigate("/TableOverview");
        }
        catch (error) {
            console.log("FULL ERROR:", error);
            console.log("ERROR RESPONSE:", error.response);
            console.log("ERROR RESPONSE DATA:", error.response?.data);
            console.log("ERROR RESPONSE DATA TYPE:", typeof error.response?.data);


            if (error.response?.status === 400) {
                setSubmitError(`Incorrect values. ${error.response.status}: ${error.response.data.message}`);
                return;
            }
            else if (error.response != null)
            {
                setSubmitError(`Something went wrong. ${error.response.status}: ${error.response.data.message}`);
                return;
            }
            setSubmitError(`Something went wrong.`);

            console.error("Failed to add table:", error);
        }
    };

    return (
    <>
        <div className="page">
            <h1 className="title">Add Table Form</h1>
            <div>
                <h4 className="subtitle">Table Number</h4>
            </div>
            <div>
                <input
                    className="textbox"
                    value={tableNumber}
                    onChange={(event) => setTableNumber(event.target.value)}
                    placeholder="Table number"
                    data-cy="table-number-input"
                />
            </div>
            <div>
                <ErrorMessage message={tableNumberError} />
            </div>
            <div>
                <h4 className="subtitle">Capacity</h4>
            </div>
            <div>
                <input 
                    className="numeric-up-down" 
                    type="number" 
                    value={tableCapacity} 
                    onChange={(event) => {
                        const value = event.target.value;

                        if (value === "" || Number.isInteger(Number(value))) {
                            setTableCapacity(value);
                        }
                    }}
                    min={1} 
                    max={20}
                    data-cy="capacity-numeric-up-down"
                />
            </div>
            <div>
                <ErrorMessage message={capacityError} />
            </div>
            <div>
                <h4 className="subtitle">Status</h4>
            </div>
            <div>
                <select
                    className="dropdown"
                    value={tableStatus}
                    onChange={(event) => setTableStatus(event.target.value)}
                    data-cy="status-dropdown"
                >
                    {statusOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                            {option.label}
                        </option>
                    ))}
                </select>
            </div>
            <div>
                <ErrorMessage message={statusError} />
            </div>
            <div>
                <ErrorMessage message={submitError} />
            </div>
            <button
                className="primary-button"
                onClick={() => addTable()}
                data-cy="add-table-button"
            >
                Add Table
            </button>
        </div>
    </>
  )
}
