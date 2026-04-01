function Cards({ data }) {
  if (!data) return <p>Loading...</p>;

  return (
    <>
      <div className="card big highlight">
        🌡 {data.temperature} °C
      </div>

      <div className="card small">
        💧 {data.humidity} %
      </div>

      <div className="card small">
        🚪 {data.door}
      </div>
    </>
  );
}

export default Cards;