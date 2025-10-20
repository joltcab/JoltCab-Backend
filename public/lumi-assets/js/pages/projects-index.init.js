/**
 * Theme: Moondy - Responsive Tailwindcss Admin Dashboard
 * Author: Mannatthemes
 * Project Dashboard Js
 */


      
var options = {
  series: [
  {
    data: [
      {
        x: 'Payment',
        y: [2800, 4500]
      },
      {
        x: 'Banking',
        y: [3200, 4100]
      },
      {
        x: 'Trading',
        y: [2950, 7800]
      },
      {
        x: 'Ecommerce',
        y: [3000, 4600]
      },
      {
        x: 'Cricket',
        y: [3500, 4100]
      },
      {
        x: 'Marketing',
        y: [4500, 6500]
      },
      {
        x: 'Crypto',
        y: [4100, 5600]
      }
    ]
  }
],
  chart: {
  height: 340,
  type: 'rangeBar',
  zoom: {
    enabled: false
  },
  toolbar: {
    show: false,
  },
},
plotOptions: {
  bar: {
    isDumbbell: true,
    columnWidth: 3,
    dumbbellColors: [['#008FFB', '#00E396']]
  }
},
legend: {
  show: true,
  showForSingleSeries: true,
  position: 'top',
  horizontalAlign: 'right',
  customLegendItems: ['Used Budget', 'Total Budget']
},
fill: {
  type: 'gradient',
  gradient: {
    type: 'vertical',
    gradientToColors: ['#00E396'],
    inverseColors: true,
    stops: [0, 100]
  }
},
grid: {
  xaxis: {
    lines: {
      show: true
    }
  },
  yaxis: {
    lines: {
      show: false
    },
  },
  strokeDashArray: 2.5,
  },
  xaxis: {
    tickPlacement: 'on'
  },
  yaxis: {
    labels: {
      formatter: function (value) {
        return "$" + value ;
      }
    },
  }
};

var chart = new ApexCharts(document.querySelector("#Budget"), options);
chart.render();

var options = {
  chart: {
      height: 225,
      type: 'area',
      stacked: true,
      toolbar: {
        show: false,
        autoSelected: 'zoom'
      },
  },
  colors: ['#2a77f4'],
  dataLabels: {
      enabled: false
  },
  stroke: {
      curve: 'smooth',
      width: [2, 2],
      dashArray: [0, 4],
      lineCap: 'round'
  },
  grid: {
    borderColor: "#45404a2e",
    padding: {
      left: 0,
      right: 0
    },
    strokeDashArray: 3,
  },
  markers: {
    size: 0,
    hover: {
      size: 0
    }
  },
  series: [{
      name: 'Unique Visits',
      data: [10,10,50,20,70,20,80,30,75,40,60,60]
  }],

  xaxis: {
      type: 'month',
      categories: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      axisBorder: {
        show: true,
        color: '#45404a2e',
      },  
      axisTicks: {
        show: true,
        color: '#45404a2e',
      },                  
  },
  fill: {
    type: "gradient",
    gradient: {
      shadeIntensity: 1,
      opacityFrom: 0.4,
      opacityTo: 0.3,
      stops: [0, 90, 100]
    }
  },
  
  tooltip: {
      x: {
          format: 'dd/MM/yy HH:mm'
      },
  },
  legend: {
    position: 'top',
    horizontalAlign: 'right'
  },
}

var chart = new ApexCharts(
  document.querySelector("#overview"),
  options
);

chart.render();

// Radial

var options = {
  chart: {
    type: 'radialBar',
    height: 295,
    dropShadow: {
      enabled: true,
      top: 5,
      left: 0,
      bottom: 0,
      right: 0,
      blur: 5,
      color: '#45404a2e',
      opacity: 0.35
    },
  },
  plotOptions: {
    radialBar: {
      offsetY: -10,
      startAngle: 0,
      endAngle: 270,
      hollow: {
        margin: 5,
        size: '50%',
        background: 'transparent',  
      },
      track: {
        show: false,
      },
      dataLabels: {
        name: {
            fontSize: '18px',
        },
        value: {
            fontSize: '16px',
            color: '#50649c',
        },
        
      }
    },
  },
  colors: ["#2a76f4","rgba(42, 118, 244, .5)","rgba(42, 118, 244, .18)"],
  stroke: {
    lineCap: 'round'
  },
  series: [71, 63, 100],
  labels: ['Completed', 'Active', 'Assigned'],
  legend: {
    show: true,
    floating: true,
    position: 'left',
    offsetX: -10,
    offsetY: 0,
  },
  responsive: [{
      breakpoint: 480,
      options: {
          legend: {
              show: true,
              floating: true,
              position: 'left',
              offsetX: 10,
              offsetY: 0,
          }
      }
  }]
}


var chart = new ApexCharts(
  document.querySelector("#task_status"),
  options
);

chart.render();


//  Litepicker
new Litepicker({ 
  element: document.getElementById('light_datepicker'),
  singleMode: true,
  inlineMode: true,
})