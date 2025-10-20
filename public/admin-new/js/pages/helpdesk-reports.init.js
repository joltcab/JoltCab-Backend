/**
 * Theme: Moondy - Responsive Tailwindcss Admin Dashboard
 * Author: Mannatthemes
 * Helpdesk Dashboard Js
 */


// saprkline chart

var options = {
  chart: {
    height: 295,
    type: "donut",
  },
  plotOptions: {
    pie: {
      donut: {
        size: "60%",
      },
    },
  },
  dataLabels: {
    enabled: false,
  },

  stroke: {
    show: true,
    width: 2,
    colors: ["transparent"],
  },

  series: [50, 25, 25],
  legend: {
    show: true,
    position: "bottom",
    horizontalAlign: "center",
    verticalAlign: "middle",
    floating: false,
    fontSize: "13px",
    offsetX: 0,
    offsetY: 0,
  },
  labels: ["Excellent", "Very Good", "Good"],
  colors: ["#2a76f4", "rgba(42, 118, 244, .5)", "rgba(42, 118, 244, .18)"],

  responsive: [
    {
      breakpoint: 600,
      options: {
        plotOptions: {
          donut: {
            customScale: 0.2,
          },
        },
        chart: {
          height: 240,
        },
        legend: {
          show: false,
        },
      },
    },
  ],
  tooltip: {
    y: {
      formatter: function (val) {
        return val + " %";
      },
    },
  },
};

var chart = new ApexCharts(document.querySelector("#ana_device"), options);
chart.render();


var options = {
  series: [{
  name: 'Series 1',
  data: [20, 100, 40, 30, 50, 80, 33],
}],
  chart: {
  height: 330,
  type: 'radar',
  toolbar: {
    show: false
  },
},
dataLabels: {
  enabled: true
},
options : {
  plotOptions: {
    radar: {
      size: 140,
      polygons: {
        strokeColors: '#fff',
        fill: {
          colors: ['rgba(241, 245, 249, .3)', 'transparent']
        }
      }
    }
  }
},

colors: ['#1a9e8e'],
markers: {
  size: 5,
  colors: ['#f6c000'],
  strokeColor: '#f6c000',
  strokeWidth: 2,
},
tooltip: {
  y: {
    formatter: function(val) {
      return val
    }
  }
},
xaxis: {
  categories: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
},
dataLabels: {
  enabled: true,
  background: {
    enabled: true,
    foreColor: '#fff',
    borderRadius:2,
  },
  style: {
    fontSize: '10px',
    colors: ['#1a9e8e'],
  },
},
yaxis: {
  tickAmount: 7,
  labels: {
    formatter: function(val, i) {
      if (i % 2 === 0) {
        return val
      } else {
        return ''
      }
    }
  }
}
};

var chart = new ApexCharts(document.querySelector("#daily-report"), options);
chart.render();