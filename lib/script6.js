var gl,
    shaderProgram,
    vertices,
    vertexCount = 5000;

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
    // Diasumsikan fungsi getShader dan shader (vs, fs) dimuat dari HTML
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
        // Math.random() * 2 - 1 menghasilkan angka acak antara -1 dan 1
        vertices.push(Math.random() * 2 - 1); // x
        vertices.push(Math.random() * 2 - 1); // y
    }

    var buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    // Menggunakan gl.DYNAMIC_DRAW karena data vertex akan diubah setiap frame
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.DYNAMIC_DRAW);

    // Setup Attrib untuk Koordinat (Posisi)
    var coords = gl.getAttribLocation(shaderProgram, "coords");
    // Pointer diatur ke 2 komponen per vertex (hanya x dan y, tidak ada z)
    gl.vertexAttribPointer(coords, 2, gl.FLOAT, false, 0, 0); 
    gl.enableVertexAttribArray(coords);
    // gl.bindBuffer(gl.ARRAY_BUFFER, null); // Baris ini dikomentari

    // Setup Attrib untuk Ukuran Titik (PointSize)
    var pointSize = gl.getAttribLocation(shaderProgram, "pointSize");
    gl.vertexAttrib1f(pointSize, 1); // Ukuran titik 1 piksel

    // Setup Uniform untuk Warna (Hitam)
    var color = gl.getUniformLocation(shaderProgram, "color");
    gl.uniform4f(color, 0, 0, 0, 1);
}

// --- Fungsi Animasi ---

function draw() {
    // Memperbarui posisi setiap vertex
    // Iterasi i < vertexCount * 2 karena setiap vertex memiliki 2 komponen (x dan y)
    for (var i = 0; i < vertexCount * 2; i += 2) {
        // Gerakan acak pada sumbu x
        vertices[i] += Math.random() * 0.01 - 0.005;
        // Gerakan acak pada sumbu y
        vertices[i + 1] += Math.random() * 0.01 - 0.005;
    }

    // Mengganti data buffer dengan posisi baru
    // Offset 0 digunakan karena seluruh array sedang diperbarui
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, new Float32Array(vertices)); 
    
    gl.clear(gl.COLOR_BUFFER_BIT);
    
    // Menggambar 5000 titik
    gl.drawArrays(gl.POINTS, 0, vertexCount);

    // Meminta browser untuk memanggil fungsi draw lagi pada frame berikutnya
    requestAnimationFrame(draw);
}

// --- Fungsi Utilitas getShader (Disertakan di sini untuk kelengkapan) ---

/*
 * https://developer.mozilla.org/en-
 * US/docs/Web/API/WebGL_API/Tutorial/Adding_2D_content_to_a_WebGL_
 * context
 */
function getShader(gl, id) {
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