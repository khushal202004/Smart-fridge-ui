import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { getFridgeData } from "../services/api";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import Charts from "../components/Charts";

function Dashboard() {
  const [unit, setUnit] = useState("C");
  const [dark, setDark] = useState(true);
  const [data, setData] = useState(null);
  const [status, setStatus] = useState("✅ All Good");
  const [toast, setToast] = useState("");
  const [lastUpdated, setLastUpdated] = useState("");

  const [audio, setAudio] = useState(null);
  const [canPlaySound, setCanPlaySound] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [alertActive, setAlertActive] = useState(false);

  // 🆕 INVENTORY STATES
  const [items, setItems] = useState([]);
  const [newItem, setNewItem] = useState({ name: "", expiry: "" });

  // 🔄 Fetch sensor data
  useEffect(() => {
    const interval = setInterval(() => {
      getFridgeData()
        .then(res => {
          const d = res.data;
          if (!d) return;

          setData(d);
          setLastUpdated(new Date().toLocaleTimeString());

          if (d.temperature > 5) {
            setStatus("⚠️ High Temp!");
            setToast("⚠️ Temperature too high!");
            setAlertActive(true);

            if (canPlaySound && audio && !isPlaying) {
              audio.play().then(() => {
                setIsPlaying(true);
              }).catch(() => {});
            }

          } else {
            setStatus("✅ All Good");
            setAlertActive(false);

            if (audio && isPlaying) {
              audio.pause();
              audio.currentTime = 0;
              setIsPlaying(false);
            }
          }

          if (d.door === "OPEN") {
            setStatus("🚪 Door Open!");
            setToast("🚪 Door is open!");
          }

          if (d.humidity > 75) {
            setStatus("💧 Humidity High!");
            setToast("💧 Humidity too high!");
          }

          setTimeout(() => setToast(""), 3000);
        })
        .catch(err => console.error(err));

    }, 2000);

    return () => clearInterval(interval);
  }, [canPlaySound, audio, isPlaying]);

  // 🆕 FETCH INVENTORY
  useEffect(() => {
    fetch("http://localhost/smart-fridge/getItems.php")
      .then(res => res.json())
      .then(data => setItems(data));
  }, []);

  // 🆕 ADD ITEM
  const addItem = () => {
    if (!newItem.name || !newItem.expiry) return;

    fetch("http://localhost/smart-fridge/addItem.php", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded"
      },
      body: `name=${newItem.name}&expiry=${newItem.expiry}`
    })
      .then(res => res.text())
      .then(() => {
        setItems([...items, newItem]);
        setNewItem({ name: "", expiry: "" });
      });
  };

  // 🆕 DELETE ITEM (NEW)
  const deleteItem = (id) => {
    fetch("http://localhost/smart-fridge/deleteItem.php", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded"
      },
      body: `id=${id}`
    })
      .then(res => res.text())
      .then(() => {
        setItems(items.filter(item => item.id !== id));
      });
  };

  const displayTemp =
    unit === "C"
      ? data?.temperature
      : ((data?.temperature * 9) / 5 + 32).toFixed(1);

  return (
    <div
      className="container"
      style={{
        background: dark ? "#0f172a" : "#f9fafb",
        color: dark ? "white" : "black"
      }}
    >
      <Sidebar />

      <div className="main">
        <Topbar />

        <div style={{ margin: "10px" }}>
          <button onClick={() => setUnit(unit === "C" ? "F" : "C")}>
            Switch to °{unit === "C" ? "F" : "C"}
          </button>

          <button onClick={() => setDark(!dark)} style={{ marginLeft: "10px" }}>
            Toggle Theme
          </button>

          <button
            style={{ marginLeft: "10px", background: "green", color: "white" }}
            onClick={() => {
              const a = new Audio(
                "https://actions.google.com/sounds/v1/alarms/alarm_clock.ogg"
              );
              a.loop = true;
              setAudio(a);
              setCanPlaySound(true);
            }}
          >
            🔊 Enable Sound
          </button>

          <p style={{ marginTop: "5px" }}>
            🕒 Last updated: {lastUpdated || "--"}
          </p>
        </div>

        <div className="grid">

           <motion.div
  className="card big"
  style={{
    background:
      data?.temperature > 5
        ? "linear-gradient(135deg, #ef4444, #7f1d1d)"
        : undefined,
    boxShadow:
      data?.temperature > 5
        ? "0 0 25px rgba(239,68,68,0.6)"
        : undefined
  }}
>
            <div>🌡 Temperature</div>
            <div style={{ fontSize: "42px" }}>
              {displayTemp ?? "--"} °{unit}
            </div>
          </motion.div>

          <motion.div className="card small">
            💧 {data?.humidity ?? "--"} %
          </motion.div>

          <motion.div className="card small">
            🚪 {data?.door ?? "--"}
          </motion.div>

          <motion.div className="card status">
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

        {/* 🆕 INVENTORY SECTION */}
        <div className="card" style={{ marginTop: "20px" }}>
          <h3 className="inventory-title">🧊 Fridge Inventory</h3>

          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
            <input
              className="inventory-input"
              placeholder="Item name"
              value={newItem.name}
              onChange={(e) =>
                setNewItem({ ...newItem, name: e.target.value })
              }
            />

            <input
              className="inventory-input"
              type="date"
              value={newItem.expiry}
              onChange={(e) =>
                setNewItem({ ...newItem, expiry: e.target.value })
              }
            />

            <button className="inventory-button" onClick={addItem}>
              Add Item
            </button>
          </div>

          <div style={{ marginTop: "15px" }}>
            {items.map((item, index) => {
              const daysLeft =
                (new Date(item.expiry) - new Date()) / (1000 * 60 * 60 * 24);

              return (
                <div key={index} className="inventory-item">
                  <span>
                    🥫 {item.name} ({item.expiry})
                  </span>

                  <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                    {daysLeft < 2 && (
                      <span className="inventory-warning">⚠️</span>
                    )}

                    {/* 🗑 DELETE BUTTON */}
                    <button
                      onClick={() => deleteItem(item.id)}
                      style={{
                        background: "#ef4444",
                        border: "none",
                        color: "white",
                        padding: "5px 10px",
                        borderRadius: "8px",
                        cursor: "pointer"
                      }}
                    >
                      🗑
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {toast && (
        <motion.div className="toast">
          {toast}
        </motion.div>
      )}
    </div>
  );
}

export default Dashboard;