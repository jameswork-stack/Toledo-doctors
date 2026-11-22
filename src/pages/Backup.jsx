
import { useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebase";
import "../styles/Backup.css";

function Backup() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  
const handleBackup = async () => {
  setLoading(true);
  setMessage("");

  try {
    // Get ALL documents from transactions collection
    const snapshot = await getDocs(
      collection(db, "transactions")
    );

    const records = snapshot.docs.map((doc) => ({
      id: doc.id,
      data: doc.data(),
    }));

    if (records.length === 0) {
      setMessage("No transaction records found.");
      return;
    }

    const backup = {
      version: 1,
      collection: "transactions",
      backupDate: new Date().toISOString(),
      totalRecords: records.length,
      records,
    };

    const json = JSON.stringify(backup, null, 2);

    const blob = new Blob([json], {
      type: "application/json",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    const date = new Date().toISOString().split("T")[0];

    link.href = url;
    link.download = `transactions-backup-${date}.json`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);

    setMessage(
      `Successfully backed up ${records.length} transactions.`
    );
  } catch (error) {
    console.error("Backup error:", error);
    setMessage("Backup failed. Please try again.");
  } finally {
    setLoading(false);
  }
};


  return (
    <div className="backup-page">
      <div className="backup-card">
        <h1>Database Backup</h1>

        <p>
          Download a copy of your receipt records
          for safekeeping and recovery.
        </p>

        <button
          onClick={handleBackup}
          disabled={loading}
        >
          {loading
            ? "Creating Backup..."
            : "Download Backup"}
        </button>

        {message && <p className="backup-message">{message}</p>}
      </div>
    </div>
  );
}

export default Backup;
