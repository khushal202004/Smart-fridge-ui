import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { getFridgeData } from "../services/api";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import Charts from "../components/Charts";

function Dashboard() {

  const [data, setData] = useState(null);
  const [status, setStatus] = useState("✅ All Good");
  const [toast, setToast] = useState("");

  useEffect(() => {
    const interval = setInterval(() => {
      getFridgeData()
        .then(res => {
          const d = res.data;
          if (!d) return;

          setData(d);

          if (d.temperature > 6) {
            setStatus("⚠️ High Temp!");
            setToast("⚠️ Temperature too high!");
          }
          else if (d.door === "OPEN") {
            setStatus("🚪 Door Open!");
            setToast("🚪 Door is open!");
          }
          else if (d.humidity > 75) {
            setStatus("💧 Humidity High!");
            setToast("💧 Humidity too high!");
          }
          else {
            setStatus("✅ All Good");
          }

          setTimeout(() => setToast(""), 3000);
        })
        .catch(err => console.error(err));

    }, 2000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="container">
      <Sidebar />

      <div className="main">
        <Topbar />

        <div className="grid">

          <motion.div
            className="card big"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            style={{
              background:
                data?.temperature > 6
                  ? "linear-gradient(135deg, #ef4444, #dc2626)"
                  : "linear-gradient(135deg, #22c55e, #16a34a)",
              color: "black"
            }}
          >
            🌡 {data?.temperature ?? "--"} °C
          </motion.div>

          <motion.div className="card small" whileHover={{ scale: 1.05 }}>
            💧 {data?.humidity ?? "--"} %
          </motion.div>

          <motion.div className="card small" whileHover={{ scale: 1.05 }}>
            🚪 {data?.door ?? "--"}
          </motion.div>

          <motion.div
            className="card status"
            animate={{
              backgroundColor:
                status.includes("High") || status.includes("Open")
                  ? "#7f1d1d"
                  : "#111827"
            }}
          >
            {status}
          </motion.div>

          <div className="card chart">
            <Charts type="temp" data={data} />
          </div>

          <div className="card chart">
            <Charts type="humidity" data={data} />
          </div>

          <div className="card chart-wide">
            <Charts type="combo" data={data} />
          </div>

        </div>
      </div>

      {toast && (
        <motion.div
          className="toast"
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
        >
          {toast}
        </motion.div>
      )}
    </div>
  );
}

export default Dashboard;