var gl,
    shaderProgram,
    vertices,
    vertexCount = 5000,
    mouseX = 0,
    mouseY = 0;

// Diasumsikan 'canvas' telah didefinisikan sebelumnya, misalnya di initGL atau scope global.
// Namun, biasanya elemen canvas perlu didapatkan setelah initGL atau setelah DOM siap.
// Untuk tujuan demonstrasi, saya akan menambahkan inisialisasi 'canvas' di luar blok ini:
// var canvas = document.getElementById("canvas"); // Diperlukan di sini, atau di scope yang lebih tinggi.

// Panggilan fungsi utama
initGL();
createShaders();
createVertices();

// Dapatkan elemen canvas setelah initGL dieksekusi untuk memastikan gl sudah ada
var canvas = document.getElementById("canvas"); 
if (canvas) {
    // Tambahkan event listener untuk mengukur posisi mouse
    canvas.addEventListener("mousemove", function(event) {
        // Mengubah koordinat piksel mouse (clientX, clientY) menjadi koordinat WebGL (-1 ke 1)
        mouseX = map(event.clientX, 0, canvas.width, -1, 1);
        mouseY = map(event.clientY, canvas.height, 0, -1, 1); // Membalikkan sumbu Y untuk WebGL
    });
}

draw();

// --- Fungsi Utilitas Matematika ---

/**
 * Memetakan nilai dari satu rentang (minSrc hingga maxSrc) ke rentang lain (minDst hingga maxDst).
 */
function map(value, minSrc, maxSrc, minDst, maxDst) {
    return (value - minSrc) / (maxSrc - minSrc) * (maxDst - minDst) + minDst;
}


// --- Fungsi Inisialisasi dan Utilitas WebGL ---

function initGL() {
    var canvas = document.getElementById("canvas");
    console.log(canvas);
    gl = canvas.getContext("webgl");
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(1, 1, 1, 1); // Warna latar belakang Putih
}

function createShaders() {
    // Memuat shader dari tag <script> HTML
    var vertexShader = getShader(gl, "shader-vs");
    var fragmentShader = getShader(gl, "shader-fs");

    shaderProgram = gl.createProgram();
    gl.attachShader(shaderProgram, vertexShader);
    gl.attachShader(shaderProgram, fragmentShader);
    gl.linkProgram(shaderProgram);
    gl.useProgram(shaderProgram);
}

function createVertices() {
    vertices = [];
    // Membuat 5000 titik (x, y) dengan koordinat acak
    for (var i = 0; i < vertexCount; i++) {
        vertices.push(Math.random() * 2 - 1); // x
        vertices.push(Math.random() * 2 - 1); // y
    }

    var buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.DYNAMIC_DRAW);

    // Setup Attrib untuk Koordinat (Posisi)
    var coords = gl.getAttribLocation(shaderProgram, "coords");
    gl.vertexAttribPointer(coords, 2, gl.FLOAT, false, 0, 0); 
    gl.enableVertexAttribArray(coords);
    // gl.bindBuffer(gl.ARRAY_BUFFER, null); // Baris ini dikomentari

    // Setup Attrib untuk Ukuran Titik (PointSize)
    var pointSize = gl.getAttribLocation(shaderProgram, "pointSize");
    gl.vertexAttrib1f(pointSize, 5); // Ukuran titik 5 piksel

    // Setup Uniform untuk Warna
    var color = gl.getUniformLocation(shaderProgram, "color");
    gl.uniform4f(color, 1, 0, 0, 1); // Warna Merah (R=1, G=0, B=0, A=1)
}

// --- Fungsi Animasi dan Interaksi ---

function draw() {
    // Memperbarui posisi setiap vertex
    for (var i = 0; i < vertexCount * 2; i += 2) {
        
        // 1. Hitung vektor dan jarak partikel dari mouse
        var dx = vertices[i] - mouseX;
        var dy = vertices[i + 1] - mouseY;
        var dist = Math.sqrt(dx * dx + dy * dy);
        
        // 2. Terapkan Logika Interaksi
        if (dist < 0.2) { 
            // Jika partikel berada dalam jarak 0.2 unit dari mouse (area tolakan)
            
            // Pindahkan partikel menjauh dari mouse
            // Vektor normal dikalikan dengan konstanta (0.2)
            vertices[i] = mouseX + dx / dist * 0.2; 
            vertices[i + 1] = mouseY + dy / dist * 0.2;
            
        } else {
            // Jika partikel di luar area tolakan, berikan gerakan acak kecil
            vertices[i] += Math.random() * 0.01 - 0.005;
            vertices[i + 1] += Math.random() * 0.01 - 0.005;
        }
    }

    // Kirim data vertex yang diperbarui ke GPU
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, new Float32Array(vertices)); 
    
    gl.clear(gl.COLOR_BUFFER_BIT);
    
    gl.drawArrays(gl.POINTS, 0, vertexCount);

    // Ulangi pada frame berikutnya
    requestAnimationFrame(draw);
}

// --- Fungsi Utilitas getShader ---

function getShader(gl, id) {
    // ... (Logika yang identik dengan kode sebelumnya untuk mengambil, mengkompilasi,
    // dan memverifikasi shader dari tag <script> HTML)
    
    var shaderScript, theSource, currentChild, shader;

    shaderScript = document.getElementById(id);

    if (!shaderScript) {
        return null;
    }

    theSource = "";
    currentChild = shaderScript.firstChild;

    while (currentChild) {
        if (currentChild.nodeType == currentChild.TEXT_NODE) {
            theSource += currentChild.textContent;
        }
        currentChild = currentChild.nextSibling;
    }

    if (shaderScript.type == "x-shader/x-fragment") {
        shader = gl.createShader(gl.FRAGMENT_SHADER);
    } else if (shaderScript.type == "x-shader/x-vertex") {
        shader = gl.createShader(gl.VERTEX_SHADER);
    } else {
        // Unknown shader type
        return null;
    }

    gl.shaderSource(shader, theSource);

    // Compile the shader program
    gl.compileShader(shader);

    // See if it compiled successfully
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        alert("An error occurred compiling the shaders: " +
              gl.getShaderInfoLog(shader));
        return null;
    }

    return shader;
}