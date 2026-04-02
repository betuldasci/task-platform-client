import React from "react";
import { PieChart, Pie, Cell, Tooltip } from "recharts";

const TaskChart = ({ data, activeFilter, onSliceClick }) => {
  if (data.length === 0) {
    return <p style={{ color: "#888" }}>Grafik için veri yok.</p>;
  }

  return (
    <PieChart width={250} height={250}>
      <Pie
        data={data}
        cx={120}
        cy={120}
        innerRadius={50}
        outerRadius={100}
        dataKey="value"
        animationBegin={0}
        animationDuration={800}
        onClick={(_, index) => onSliceClick(data[index].name)}
        style={{ cursor: "pointer", outline: "none" }}
      >
        {data.map((entry, index) => (
          <Cell
            key={index}
            fill={entry.color}
            opacity={
              activeFilter === null || activeFilter === entry.name ? 1 : 0.3
            }
            stroke={activeFilter === entry.name ? "#333" : "#fff"}
            strokeWidth={activeFilter === entry.name ? 3 : 1}
          />
        ))}
      </Pie>
      <Tooltip
        formatter={(value, name) => [`${value} görev`, name]}
      />
    </PieChart>
  );
};

export default TaskChart;