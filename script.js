// 全局变量
let waveAnimation = null;
let map = null;
let bar3dData = {
    x: [1, 2, 3, 4],
    y: [1, 2, 3, 4],
    z: [7, 5, 9, 3]
};

// 初始化
document.addEventListener('DOMContentLoaded', function() {
    initializeBar3D();
    initializeWaveAnimation();
    initializeMap();
    initializeSurface();
});

// 标签页切换
function showTab(tabName) {
    // 隐藏所有内容
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    
    // 重置所有按钮样式
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('bg-blue-500', 'text-white');
        btn.classList.add('bg-gray-300', 'text-gray-700');
    });
    
    // 显示选中的标签
    document.getElementById(tabName).classList.add('active');
    document.getElementById('btn-' + tabName).classList.remove('bg-gray-300', 'text-gray-700');
    document.getElementById('btn-' + tabName).classList.add('bg-blue-500', 'text-white');
    
    // 特殊处理地图初始化
    if (tabName === 'exercise3' && !map) {
        setTimeout(initializeMap, 100);
    }
}

// ============= 习题1：3D柱形图 =============
function initializeBar3D() {
    const colors = ['rgba(135, 206, 235, 0.8)', 'rgba(144, 238, 144, 0.8)', 
                   'rgba(255, 182, 193, 0.8)', 'rgba(255, 215, 0, 0.8)'];
    
    const data = [{
        type: 'mesh3d',
        x: [],
        y: [],
        z: [],
        i: [],
        j: [],
        k: [],
        opacity: 0.8,
        color: colors
    }];

    // 创建柱子的3D网格
    bar3dData.x.forEach((x, idx) => {
        const y = bar3dData.y[idx];
        const z = bar3dData.z[idx];
        const dx = dy = 0.4;
        
        // 柱子的8个顶点
        const vertices = [
            [x-dx/2, y-dy/2, 0], [x+dx/2, y-dy/2, 0],
            [x+dx/2, y+dy/2, 0], [x-dx/2, y+dy/2, 0],
            [x-dx/2, y-dy/2, z], [x+dx/2, y-dy/2, z],
            [x+dx/2, y+dy/2, z], [x-dx/2, y+dy/2, z]
        ];
        
        // 添加顶点坐标
        vertices.forEach(v => {
            data[0].x.push(v[0]);
            data[0].y.push(v[1]);
            data[0].z.push(v[2]);
        });
        
        // 定义柱子的面
        const base = idx * 8;
        const faces = [
            [base, base+1, base+5], [base, base+5, base+4], // 前面
            [base+1, base+2, base+6], [base+1, base+6, base+5], // 右面
            [base+2, base+3, base+7], [base+2, base+7, base+6], // 后面
            [base+3, base, base+4], [base+3, base+4, base+7], // 左面
            [base, base+1, base+2], [base, base+2, base+3], // 底面
            [base+4, base+5, base+6], [base+4, base+6, base+7]  // 顶面
        ];
        
        faces.forEach(face => {
            data[0].i.push(face[0]);
            data[0].j.push(face[1]);
            data[0].k.push(face[2]);
        });
    });

    const layout = {
        title: '3D柱形图',
        scene: {
            xaxis: { title: 'X', range: [0, 5] },
            yaxis: { title: 'Y', range: [0, 5] },
            zaxis: { title: 'Z', range: [0, 10] },
            camera: {
                eye: { x: 1.5, y: 1.5, z: 0.5 }
            }
        },
        margin: { l: 0, r: 0, b: 0, t: 40 }
    };

    Plotly.newPlot('bar3d-plot', data, layout, {responsive: true});
    
    // 添加滑块事件监听
    document.getElementById('elevation').addEventListener('input', function(e) {
        document.getElementById('elevation-value').textContent = e.target.value + '°';
        updateBar3D();
    });
    
    document.getElementById('azimuth').addEventListener('input', function(e) {
        document.getElementById('azimuth-value').textContent = e.target.value + '°';
        updateBar3D();
    });
}

function updateBar3D() {
    const elevation = parseFloat(document.getElementById('elevation').value);
    const azimuth = parseFloat(document.getElementById('azimuth').value);
    
    const update = {
        'scene.camera': {
            eye: {
                x: Math.cos(azimuth * Math.PI / 180) * Math.cos(elevation * Math.PI / 180),
                y: Math.sin(azimuth * Math.PI / 180) * Math.cos(elevation * Math.PI / 180),
                z: Math.sin(elevation * Math.PI / 180)
            }
        }
    };
    
    Plotly.relayout('bar3d-plot', update);
}

function randomizeBars() {
    bar3dData.z = bar3dData.z.map(() => Math.floor(Math.random() * 8) + 2);
    initializeBar3D();
}

// ============= 习题2：衰减正弦波动画 =============
function initializeWaveAnimation() {
    const canvas = document.getElementById('wave-canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = canvas.offsetWidth;
    canvas.height = 300;
    
    let phase = 0;
    
    function drawWave() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // 获取控制参数
        const speed = parseFloat(document.getElementById('wave-speed').value) / 5;
        const damping = parseFloat(document.getElementById('damping').value) / 100;
        
        // 绘制坐标轴
        ctx.strokeStyle = '#ccc';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, canvas.height / 2);
        ctx.lineTo(canvas.width, canvas.height / 2);
        ctx.stroke();
        
        // 绘制波形
        ctx.strokeStyle = '#007bff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        
        for (let x = 0; x < canvas.width; x++) {
            const t = (x / canvas.width) * 10 * Math.PI;
            const y = Math.exp(-damping * t) * Math.sin(t - phase) + 1;
            const canvasY = canvas.height / 2 - y * canvas.height / 3;
            
            if (x === 0) {
                ctx.moveTo(x, canvasY);
            } else {
                ctx.lineTo(x, canvasY);
            }
        }
        
        ctx.stroke();
        
        // 绘制标签
        ctx.fillStyle = '#333';
        ctx.font = '12px Arial';
        ctx.fillText('t', canvas.width - 20, canvas.height / 2 - 10);
        ctx.fillText('y', 10, 20);
        
        phase += 0.05 * speed;
    }
    
    waveAnimation = setInterval(drawWave, 50);
}

function startWaveAnimation() {
    if (!waveAnimation) {
        initializeWaveAnimation();
    }
}

function stopWaveAnimation() {
    if (waveAnimation) {
        clearInterval(waveAnimation);
        waveAnimation = null;
    }
}

// ============= 习题3：跨国航线地图 =============
function initializeMap() {
    if (map) return;
    
    map = L.map('map').setView([20, 100], 3);
    
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
    }).addTo(map);
    
    // 北京坐标
    const beijing = [39.90, 116.40];
    const kuala = [3.13, 101.68];
    
    // 添加标记
    const beijingMarker = L.marker(beijing).addTo(map)
        .bindPopup('<b>北京</b><br>39.90°N, 116.40°E');
    
    const kualaMarker = L.marker(kuala).addTo(map)
        .bindPopup('<b>吉隆坡</b><br>3.13°N, 101.68°E');
    
    // 绘制航线
    const flightPath = L.polyline([beijing, kuala], {
        color: 'blue',
        weight: 3,
        opacity: 0.7,
        dashArray: '10, 10'
    }).addTo(map);
    
    // 添加圆形标记
    L.circle(beijing, {
        color: 'red',
        fillColor: '#f03',
        fillOpacity: 0.5,
        radius: 500000
    }).addTo(map);
    
    L.circle(kuala, {
        color: 'green',
        fillColor: '#0f0',
        fillOpacity: 0.5,
        radius: 300000
    }).addTo(map);
    
    // 自适应视图
    map.fitBounds(flightPath.getBounds().pad(0.1));
}

function showFlightInfo() {
    const beijing = [39.90, 116.40];
    const kuala = [3.13, 101.68];
    
    // 计算距离（简化版）
    const distance = calculateDistance(beijing[0], beijing[1], kuala[0], kuala[1]);
    
    alert(`航线信息：\n出发地：北京 (39.90°N, 116.40°E)\n目的地：吉隆坡 (3.13°N, 101.68°E)\n距离：约 ${distance.toFixed(0)} 公里`);
}

function calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // 地球半径（公里）
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
}

// ============= 习题4：3D曲面展示 =============
function initializeSurface() {
    updateSurface();
}

function peaksFunction(x, y) {
    const term1 = 3 * Math.pow(1 - x, 2) * Math.exp(-(x*x) - Math.pow(y + 1, 2));
    const term2 = -10 * (x/5 - Math.pow(x,3) - Math.pow(y,5)) * Math.exp(-(x*x) - (y*y));
    const term3 = -1/3 * Math.exp(-Math.pow(x + 1, 2) - (y*y));
    return term1 + term2 + term3;
}

function updateSurface() {
    const colormap = document.getElementById('colormap').value;
    const resolution = parseInt(document.getElementById('resolution').value);
    
    const x = [];
    const y = [];
    const z = [];
    
    for (let i = 0; i < resolution; i++) {
        x[i] = [];
        y[i] = [];
        z[i] = [];
        for (let j = 0; j < resolution; j++) {
            x[i][j] = -3 + (6 * j / (resolution - 1));
            y[i][j] = -3 + (6 * i / (resolution - 1));
            z[i][j] = peaksFunction(x[i][j], y[i][j]);
        }
    }
    
    const data = [{
        type: 'surface',
        x: x[0],
        y: y.map(row => row[0]),
        z: z,
        colorscale: colormap.toLowerCase(),
        showscale: true,
        colorbar: {
            title: 'Z值',
            thickness: 20
        }
    }];
    
    const layout = {
        title: '3D曲面 (Peaks函数)',
        autosize: true,
        scene: {
            xaxis: { title: 'X' },
            yaxis: { title: 'Y' },
            zaxis: { title: 'Z' },
            camera: {
                eye: { x: 1.5, y: 1.5, z: 1.5 }
            }
        },
        margin: { l: 0, r: 0, b: 0, t: 40 }
    };
    
    const config = {responsive: true};
    
    Plotly.newPlot('surface-plot', data, layout, config);
}

function resetSurfaceView() {
    const update = {
        'scene.camera': {
            eye: { x: 1.5, y: 1.5, z: 1.5 }
        }
    };
    
    Plotly.relayout('surface-plot', update);
}