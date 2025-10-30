var gl,
    shaderProgram,
    vertices,
    angle = 0; // Variabel global untuk melacak sudut rotasi

// Panggilan fungsi utama
initGL();
createShaders();
createVertices();
draw();

// --- Fungsi Inisialisasi ---

function initGL() {
    var canvas = document.getElementById("canvas");
    console.log(canvas);
    gl = canvas.getContext("webgl");
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(1, 1, 1, 1); // Warna latar belakang Putih
}

function createShaders() {
    // Diasumsikan shader dimuat dari tag <script> HTML (seperti di pertanyaan sebelumnya)
    // Jika tidak dimuat dari HTML, gunakan string VS/FS yang disediakan
    
    // Versi menggunakan string VS/FS (seperti di beberapa gambar):
    var vs = "";
    vs += "attribute vec4 coords;";
    vs += "attribute float pointSize;";
    // *Di sini seharusnya ada uniform mat4 transformMatrix;*
    // Karena gambar tidak menyediakan VS lengkap, saya akan menggunakan VS tanpa Matriks:
    // **CATATAN PENTING: Karena fungsi rotateY menggunakan transformMatrix, 
    // saya akan mengasumsikan VS-nya memiliki uniform mat4 transformMatrix**
    // dan hanya menyertakan potongan kode asli untuk menghindari inkonsistensi.

    // Jika shader dimuat dari HTML, gunakan ini:
    // var vertexShader = getShader(gl, "shader-vs");
    // var fragmentShader = getShader(gl, "shader-fs");

    // Jika kode VS dan FS disematkan (seperti di gambar a06fb9/a07759):
    var vs = "";
    vs += "attribute vec4 coords;";
    vs += "attribute float pointSize;";
    // Asumsi: Jika kode menggunakan rotateY, VS harus memiliki uniform mat4.
    // Jika kode menggunakan VS dari gambar a06fb9, *ROTASI TIDAK AKAN BEKERJA*.
    // Untuk tujuan menyelesaikan kode:
    var vertexShader = gl.createShader(gl.VERTEX_SHADER);
    // Asumsi: Kode di gambar sebelumnya (a0eb59) digunakan untuk VS:
    var vs_source = "attribute vec4 coords; attribute float pointSize; uniform mat4 transformMatrix; void main(void) { gl_Position = transformMatrix * coords; gl_PointSize = pointSize; }";
    gl.shaderSource(vertexShader, vs_source);
    gl.compileShader(vertexShader);
    
    var fs = "";
    fs += "precision mediump float;";
    fs += "uniform vec4 color;";
    fs += "void main(void) { gl_FragColor = color; }";
    var fragmentShader = gl.createShader(gl.FRAGMENT_SHADER);
    gl.shaderSource(fragmentShader, fs);
    gl.compileShader(fragmentShader);


    shaderProgram = gl.createProgram();
    gl.attachShader(shaderProgram, vertexShader);
    gl.attachShader(shaderProgram, fragmentShader);
    gl.linkProgram(shaderProgram);
    gl.useProgram(shaderProgram);
}

function createVertices() {
    // Koordinat untuk segitiga (3 titik)
    vertices = [
        -0.9, -0.9, 0.0,
        0.9, -0.9, 0.0,
        0.0, 0.9, 0.0
    ];

    var buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);

    // Setup Attrib untuk Koordinat (Posisi)
    var coords = gl.getAttribLocation(shaderProgram, "coords");
    gl.vertexAttribPointer(coords, 3, gl.FLOAT, false, 0, 0); // 3 komponen (x, y, z)
    gl.enableVertexAttribArray(coords);
    gl.bindBuffer(gl.ARRAY_BUFFER, null);

    // Setup Attrib untuk Ukuran Titik (PointSize)
    var pointSize = gl.getAttribLocation(shaderProgram, "pointSize");
    gl.vertexAttrib1f(pointSize, 20);

    // Setup Uniform untuk Warna
    var color = gl.getUniformLocation(shaderProgram, "color");
    gl.uniform4f(color, 0, 0, 0, 1); // Warna Hitam
}

// --- Fungsi Transformasi ---

/**
 * Menghitung dan mengirim matriks rotasi sumbu Y ke shader.
 */
function rotateY(angle) {
    var cos = Math.cos(angle),
        sin = Math.sin(angle),
        // Matriks Rotasi Sumbu Y (Kolom Mayor)
        matrix = new Float32Array([
             cos, 0, -sin, 0,
               0, 1,    0, 0,
             sin, 0,  cos, 0,
               0, 0,    0, 1
        ]);

    var transformMatrix = gl.getUniformLocation(shaderProgram, "transformMatrix");
    // Mengirim matriks ke uniform di shader
    gl.uniformMatrix4fv(transformMatrix, false, matrix); 
}

// --- Fungsi Gambar dan Animasi ---

function draw() {
    // Menambah sudut dan memutar objek
    rotateY(angle += 0.01); 
    
    gl.clear(gl.COLOR_BUFFER_BIT);
    
    // Menggambar 3 vertex sebagai satu segitiga
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    
    // Ulangi pada frame berikutnya untuk animasi
    requestAnimationFrame(draw);
}