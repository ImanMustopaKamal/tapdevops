const express = require("express");
const router = express.Router();
const populationData = require("../../data/population-data.json");

router.get("/data", (req, res) => {
  try {
    res.json({
      success: true,
      data: populationData,
      lastUpdated: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Error fetching population data:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch population data",
    });
  }
});

router.get("/stats", (req, res) => {
  const stats = {
    totalPopulation: populationData.totalPopulation.toLocaleString("id-ID"),
    growthRate: `${populationData.growthRate}%`,
    year: populationData.year,
    ageGroups: populationData.ageDistribution.length,
    regions: populationData.regionalDistribution.length,
  };

  res.json({ success: true, stats });
});

router.get("/", (req, res) => {
  res.render("population-chart", {
    title: "Indonesia Population Data 2024 - Visualization",
    description:
      "Interactive charts showing Indonesian population distribution, growth trends, and regional data for 2024",
    chartTypes: [
      "Age Distribution",
      "Regional Distribution",
      "Population Growth",
      "Density Map",
    ],
  });
});

module.exports = router;
