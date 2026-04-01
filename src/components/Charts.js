import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Tooltip,
  Legend
} from "chart.js";

import { Line } from "react-chartjs-2";
import { useEffect, useState } from "react";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Tooltip,
  Legend
);

function Charts({ data, type }) {

  const [labels, setLabels] = useState([]);
  const [tempData, setTempData] = useState([]);
  const [humidityData, setHumidityData] = useState([]);

  useEffect(() => {
    if (!data) return;

    const time = new Date().toLocaleTimeString();

    setLabels(prev => [...prev, time].slice(-10));
    setTempData(prev => [...prev, Number(data.temperature)].slice(-10));
    setHumidityData(prev => [...prev, Number(data.humidity)].slice(-10));

  }, [data]);

  if (!data) return <p>Loading...</p>;

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    animation: {
      duration: 800
    },
    plugins: {
      legend: {
        labels: { color: "white" }
      }
    },
    scales: {
      x: { ticks: { color: "white" } },
      y: { ticks: { color: "white" } }
    }
  };

  if (type === "temp") {
    return (
      <Line
        data={{
          labels,
          datasets: [
            {
              label: "Temperature",
              data: tempData,
              borderColor: "#22c55e",
              tension: 0.4
            }
          ]
        }}
        options={options}
      />
    );
  }

  if (type === "humidity") {
    return (
      <Line
        data={{
          labels,
          datasets: [
            {
              label: "Humidity",
              data: humidityData,
              borderColor: "#38bdf8",
              tension: 0.4
            }
          ]
        }}
        options={options}
      />
    );
  }

  if (type === "combo") {
    return (
      <Line
        data={{
          labels,
          datasets: [
            {
              label: "Temp",
              data: tempData,
              borderColor: "#22c55e"
            },
            {
              label: "Humidity",
              data: humidityData,
              borderColor: "#38bdf8"
            }
          ]
        }}
        options={options}
      />
    );
  }
}

export default Charts;