// Population Charts JavaScript
class PopulationCharts {
  constructor() {
    this.charts = {};
    this.data = null;
    this.init();
  }

  async init() {
    await this.loadData();
    this.renderCharts();
    this.setupEventListeners();
  }

  async loadData() {
    try {
      const response = await fetch("/population/data");
      const result = await response.json();

      if (result.success) {
        this.data = result.data;
        this.updateStats();
      } else {
        throw new Error("Failed to load population data");
      }
    } catch (error) {
      console.error("Error loading population data:", error);
      this.showError("Failed to load population data. Please try again.");
    }
  }

  updateStats() {
    if (!this.data) return;

    document.getElementById("totalPopulation").textContent =
      this.data.totalPopulation.toLocaleString("id-ID");
    document.getElementById(
      "growthRate"
    ).textContent = `${this.data.growthRate}%`;
    document.getElementById("medianAge").textContent = this.data.medianAge;
    document.getElementById("populationYear").textContent = this.data.year;
  }

  renderCharts() {
    if (!this.data) return;

    this.renderAgeDistribution();
    this.renderRegionalDistribution();
    this.renderPopulationGrowth();
    this.renderGenderDistribution();
  }

  renderAgeDistribution() {
    const ctx = document.getElementById("ageChart").getContext("2d");
    const ageData = this.data.ageDistribution;

    this.charts.ageChart = new Chart(ctx, {
      type: "doughnut",
      data: {
        labels: ageData.map((item) => item.ageGroup),
        datasets: [
          {
            data: ageData.map((item) => item.percentage),
            backgroundColor: ageData.map((item) => item.color),
            borderWidth: 2,
            borderColor: "#fff",
          },
        ],
      },
      options: {
        responsive: true,
        plugins: {
          legend: {
            position: "bottom",
            labels: {
              padding: 20,
              usePointStyle: true,
            },
          },
          title: {
            display: true,
            text: "Age Distribution of Indonesia Population 2024",
            font: { size: 16 },
          },
          tooltip: {
            callbacks: {
              label: (context) => {
                const label = context.label;
                const value = context.parsed;
                const population =
                  ageData[context.dataIndex].population.toLocaleString("id-ID");
                return `${label}: ${value}% (${population} people)`;
              },
            },
          },
        },
      },
    });
  }

  renderRegionalDistribution() {
    const ctx = document.getElementById("regionChart").getContext("2d");
    const regionData = this.data.regionalDistribution;

    this.charts.regionChart = new Chart(ctx, {
      type: "bar",
      data: {
        labels: regionData.map((item) => item.region),
        datasets: [
          {
            label: "Population Percentage",
            data: regionData.map((item) => item.percentage),
            backgroundColor: regionData.map((item) => item.color),
            borderColor: regionData.map((item) => item.color),
            borderWidth: 1,
          },
        ],
      },
      options: {
        responsive: true,
        plugins: {
          legend: {
            display: false,
          },
          title: {
            display: true,
            text: "Regional Distribution of Indonesia Population",
            font: { size: 16 },
          },
          tooltip: {
            callbacks: {
              label: (context) => {
                const region = regionData[context.dataIndex];
                return [
                  `Population: ${region.population.toLocaleString("id-ID")}`,
                  `Percentage: ${context.parsed}%`,
                  `Density: ${region.density} people/km²`,
                ];
              },
            },
          },
        },
        scales: {
          y: {
            beginAtZero: true,
            title: {
              display: true,
              text: "Percentage (%)",
            },
          },
          x: {
            title: {
              display: true,
              text: "Region",
            },
          },
        },
      },
    });
  }

  renderPopulationGrowth() {
    const ctx = document.getElementById("growthChart").getContext("2d");
    const growthData = this.data.yearlyGrowth;

    this.charts.growthChart = new Chart(ctx, {
      type: "line",
      data: {
        labels: growthData.map((item) => item.year),
        datasets: [
          {
            label: "Total Population",
            data: growthData.map((item) => item.population),
            borderColor: "#3498db",
            backgroundColor: "rgba(52, 152, 219, 0.1)",
            borderWidth: 3,
            fill: true,
            tension: 0.4,
          },
        ],
      },
      options: {
        responsive: true,
        plugins: {
          title: {
            display: true,
            text: "Indonesia Population Growth (2020-2024)",
            font: { size: 16 },
          },
          tooltip: {
            callbacks: {
              label: (context) => {
                const yearData = growthData[context.dataIndex];
                return [
                  `Population: ${context.parsed.toLocaleString("id-ID")}`,
                  `Growth Rate: ${yearData.growth}%`,
                ];
              },
            },
          },
        },
        scales: {
          y: {
            beginAtZero: false,
            title: {
              display: true,
              text: "Population",
            },
            ticks: {
              callback: (value) => {
                if (value >= 1000000) {
                  return (value / 1000000).toFixed(1) + "M";
                }
                return value;
              },
            },
          },
        },
      },
    });
  }

  renderGenderDistribution() {
    const ctx = document.getElementById("genderChart").getContext("2d");
    const genderData = this.data.genderDistribution;

    this.charts.genderChart = new Chart(ctx, {
      type: "pie",
      data: {
        labels: ["Male", "Female"],
        datasets: [
          {
            data: [genderData.male, genderData.female],
            backgroundColor: ["#3498db", "#e74c3c"],
            borderWidth: 2,
            borderColor: "#fff",
          },
        ],
      },
      options: {
        responsive: true,
        plugins: {
          legend: {
            position: "bottom",
          },
          title: {
            display: true,
            text: "Gender Distribution",
            font: { size: 14 },
          },
        },
      },
    });
  }

  setupEventListeners() {
    // Refresh data button
    document.getElementById("refreshData").addEventListener("click", () => {
      this.refreshData();
    });

    // Export data button
    document.getElementById("exportData").addEventListener("click", () => {
      this.exportData();
    });
  }

  async refreshData() {
    const btn = document.getElementById("refreshData");
    const originalText = btn.innerHTML;

    btn.innerHTML =
      '<span class="spinner-border spinner-border-sm" role="status"></span> Loading...';
    btn.disabled = true;

    await this.loadData();
    this.renderCharts();

    btn.innerHTML = originalText;
    btn.disabled = false;

    // Show success message
    this.showMessage("Data refreshed successfully!", "success");
  }

  exportData() {
    if (!this.data) return;

    const dataStr = JSON.stringify(this.data, null, 2);
    const dataBlob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `indonesia-population-${this.data.year}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }

  showMessage(message, type = "info") {
    const alertDiv = document.createElement("div");
    alertDiv.className = `alert alert-${type} alert-dismissible fade show alert-custom`;
    alertDiv.innerHTML = `
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        `;

    const container = document.querySelector(".container");
    container.insertBefore(alertDiv, container.firstChild);

    // Auto remove after 5 seconds
    setTimeout(() => {
      if (alertDiv.parentElement) {
        alertDiv.remove();
      }
    }, 5000);
  }

  showError(message) {
    this.showMessage(message, "danger");
  }
}

// Initialize charts when DOM is loaded
document.addEventListener("DOMContentLoaded", () => {
  new PopulationCharts();
});
