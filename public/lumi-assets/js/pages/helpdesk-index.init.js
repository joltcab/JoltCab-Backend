/**
 * Theme: Moondy - Responsive Tailwindcss Admin Dashboard
 * Author: Mannatthemes
 * Helpdesk Dashboard Js
 */


// saprkline chart


var dash_spark_1 = {
    
  chart: {
      type: 'area',
      height: 60,
      sparkline: {
          enabled: true
      },
      dropShadow: {
        enabled: true,
        top: 12,
        left: 0,
        bottom: 5,
        right: 0,
        blur: 2,
        color: '#45404a2e',
        opacity: 0.1
    },
  },
  stroke: {
      curve: 'smooth',
      width: 2
    },
  fill: {
      opacity: 1,
      gradient: {
        shade: '#1a9e8e',
        type: "horizontal",
        shadeIntensity: 0.5,
        inverseColors: true,
        opacityFrom: 0.1,
        opacityTo: 0.1,
        stops: [0, 80, 100],
        colorStops: []
    },
  },
  series: [{
    data: [10, 10, 10, 20, 20, 20, 30, 30, 30, 40, 40, 40, 50, 50, 50, 10, 10, 10]
  }],
  yaxis: {
      min: 0
  },
  colors: ['#1a9e8e'],
}
new ApexCharts(document.querySelector("#dash_spark_1"), dash_spark_1).render();

 var dash_spark_2 = {
    
  chart: {
      type: 'area',
      height: 60,
      sparkline: {
          enabled: true
      },
      dropShadow: {
        enabled: true,
        top: 12,
        left: 0,
        bottom: 5,
        right: 0,
        blur: 2,
        color: '#45404a2e',
        opacity: 0.1
    },
  },
  stroke: {
      curve: 'smooth',
      width: 2
    },
  fill: {
      opacity: 1,
      gradient: {
        shade: '#43ced7',
        type: "horizontal",
        shadeIntensity: 0.5,
        inverseColors: true,
        opacityFrom: 0.1,
        opacityTo: 0.1,
        stops: [0, 80, 100],
        colorStops: []
    },
  },
  series: [{
    data: [10, 10, 10, 20, 20, 20, 30, 30, 30, 30, 30, 30, 20, 20, 20, 10, 10, 10]
  }],
  yaxis: {
      min: 0
  },
  colors: ['#43ced7'],
}
new ApexCharts(document.querySelector("#dash_spark_2"), dash_spark_2).render();

var dash_spark_3 = {
    
  chart: {
      type: 'area',
      height: 60,
      sparkline: {
          enabled: true
      },
      dropShadow: {
        enabled: true,
        top: 12,
        left: 0,
        bottom: 5,
        right: 0,
        blur: 2,
        color: '#45404a2e',
        opacity: 0.1
    },
  },
  stroke: {
      curve: 'smooth',
      width: 2
    },
  fill: {
      opacity: 1,
      gradient: {
        shade: '#34bfa3',
        type: "horizontal",
        shadeIntensity: 0.5,
        inverseColors: true,
        opacityFrom: 0.1,
        opacityTo: 0.1,
        stops: [0, 80, 100],
        colorStops: []
    },
  },
  series: [{
    data: [10, 10, 10, 20, 20, 20, 10, 10, 10, 30, 30, 30, 16, 16, 16, 10, 10, 10]
  }],
  yaxis: {
      min: 0
  },
  colors: ['#303daa'],
}
new ApexCharts(document.querySelector("#dash_spark_3"), dash_spark_3).render();

 var dash_spark_4 = {
    
  chart: {
      type: 'area',
      height: 60,
      sparkline: {
          enabled: true
      },
     
      dropShadow: {
        enabled: true,
        top: 12,
        left: 0,
        bottom: 5,
        right: 0,
        blur: 2,
        color: '#45404a2e',
        opacity: 0.1
    },
  },
  stroke: {
      curve: 'smooth',
      width: 2
    },
  fill: {
      opacity: 1,
      gradient: {
        shade: '#f6c000',
        type: "horizontal",
        shadeIntensity: 0.5,
        inverseColors: true,
        opacityFrom: 0.1,
        opacityTo: 0.1,
        stops: [0, 80, 100],
        colorStops: []
    },
  },
  series: [{
    data: [10, 10, 10, 16, 16, 16, 10, 10, 10, 30, 30, 30, 20, 20, 20, 10, 10, 10]
  }],
  yaxis: {
      min: 0
  },
  colors: ['#f6c000'],
}
new ApexCharts(document.querySelector("#dash_spark_4"), dash_spark_4).render();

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
  chart: {
      height: 300,
      type: 'bar',
      toolbar: {
          show: false
      },
      
  },
  plotOptions: {
      bar: {
          horizontal: false,
          endingShape: 'rounded',
          columnWidth: '25%',
      },
  },
  dataLabels: {
      enabled: false,
  },
  stroke: {
      show: true,
      width: 2,
      colors: ['transparent']
  },
  colors: ["#303daa", "#1a9e8e"],
  series: [{
      name: 'New Tickets',
      data: [68, 44, 55, 57, 56, 61, 58, 63, 60, 66, 70, 75] 
  }, {
      name: 'Solved Tickets',
      data: [51, 76, 85, 101, 98, 87, 105, 91, 114, 94, 72, 84]
  },],
  xaxis: {
      categories: ['Jan','Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      axisBorder: {
        show: true,
      },  
      axisTicks: {
        show: true,
      },    
  },
  legend: {
    offsetY: 0,
  },
  yaxis: {
      title: {
          text: 'Tickets'
      }
  },
  fill: {
      opacity: 1,
  },
  // legend: {
  //     floating: true
  // },
  grid: {
    row: {
      colors: ['transparent', 'transparent'], // takes an array which will be repeated on columns
      opacity: 0.2
    },
    padding: {
      left: 0,
      right: 0
    },
    strokeDashArray: 3,
  },
  
  tooltip: {
      y: {
          formatter: function (val) {
              return "" + val + ""
          }
      }
  }
}

var chart = new ApexCharts(
  document.querySelector("#help_dash_1"),
  options
);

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