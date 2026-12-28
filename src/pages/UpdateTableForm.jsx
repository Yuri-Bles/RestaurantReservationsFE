import { useEffect, useState } from "react";
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import ErrorMessage from "../components/ErrorMessage.jsx";
import TableService from "../services/TableService.jsx";
import NotificationWebSocketService from "../services/websockets/NotificationWebSocketService.jsx";
import UserService from "../services/UserService.jsx";
import "../styles/page.css";

export default function UpdateTableForm() {
    const navigate = useNavigate();

    const location = useLocation();
    const table = location.state?.table;

    const statusOptions = [
        { value: "ACTIVE", label: "ACTIVE" },
        { value: "INACTIVE", label: "INACTIVE" }
    ];

    const { tableNumber } = useParams();

    const [newTableNumber, setNewTableNumber] = useState(table?.tableNumber ?? "");
    const [tableNumberError, setTableNumberError] = useState("");
    const [tableCapacity, setTableCapacity] = useState(table?.capacity ?? 1);
    const [capacityError, setCapacityError] = useState("");
    const [tableStatus, setTableStatus] = useState(table?.status ?? "Active");
    const [statusError, setStatusError] = useState("");
    const [submitError, setSubmitError] = useState("");

    useEffect(() => 
    {
        NotificationWebSocketService.connect(null);

        return () => {
            NotificationWebSocketService.disconnect();
        };
    }, []);

    const updateTable = async () => {
        setTableNumberError("");
        setCapacityError("");
        setStatusError("");
        setSubmitError("");

        let hasError = false;

        if (!newTableNumber.trim()) {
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
            oldTableNumber: tableNumber.trim(),
            newTableNumber: newTableNumber.trim(),
            capacity: Number(tableCapacity),
            status: tableStatus
        };

        let response = null;

        try {
            response = await TableService.updateTable(table);

            if (response === null) { 
                setSubmitError(`Something went wrong internally, try again later`);
                return;
            }
            else if (response.status != 200) {
                setSubmitError(`Something went wrong internally, try again later. ${response.status}: ${response.data.message}`);
                return;
            }

            const userResponse = await UserService.getCurrentUser();
            const currentUser = userResponse.data.body;

            NotificationWebSocketService.sendNotification({
                senderId: currentUser.id,
                recipientRole: "EMPLOYEE",
                message: `Table ${table.oldTableNumber} has been updated to ${table.newTableNumber} with ${table.capacity} and ${table.status}.`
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

    const deleteTable = async () => {
        if (tableNumber == null)
        {
            setSubmitError(`This table doesn't exist`);
            return;
        }

        let response = null;

        const table = {
            tableNumber: tableNumber
        };

        try {
            response = await TableService.deleteTable(table);

            if (response === null) { 
                setSubmitError(`Something went wrong internally, try again later`);
                return;
            }
            else if (response.status != 200) {
                setSubmitError(`Something went wrong internally, try again later. ${response.status}: ${response.data.message}`);
                return;
            }

            const userResponse = await UserService.getCurrentUser();
            const currentUser = userResponse.data.body;

            NotificationWebSocketService.sendNotification({
                senderId: currentUser.id,
                recipientRole: "EMPLOYEE",
                message: `Table ${table.tableNumber} has been deleted.`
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

            console.error("Failed to delete table:", error);
        }
    }

    return (
    <>
        <div className="page">
            <h1 className="title">Updating Table {tableNumber}</h1>
            <div>
                <h4 className="subtitle">Table Number</h4>
            </div>
            <div>
                <input
                    className="textbox"
                    value={newTableNumber}
                    onChange={(event) => setNewTableNumber(event.target.value)}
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
                onClick={() => updateTable()}
                data-cy="update-table-button"
            >
                Update Table
            </button>
            <button
                className="primary-button"
                onClick={() => {
                    if (window.confirm("Are you sure you want to delete this table?")) {
                        deleteTable();
                    }
                }}
                data-cy="delete-table-button"
            >
                Delete Table
            </button>
        </div>
    </>
  )
}
