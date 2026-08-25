let board;
let boardWidth = 800;
let boardHeight = 300;
let context;

let playerWidth = 85;
let playerHeight = 85;
let playerX = 50;
let playerY = boardHeight - playerHeight;

let playerImg;

let player = {
    x: playerX,
    y: playerY,
    width: playerWidth,
    height: playerHeight
};

let gameOver = false;
let score = 0;

let lives = 3;
let time = 0;
let startTime;


let bgm = new Audio("bgm.mp3");
let jumpSound = new Audio("jump.mp3");
let hitSound = new Audio("hit.mp3");
let gameOverSound = new Audio("GameOver.mp3");

bgm.loop = true;
bgm.volume = 0.3;
jumpSound.volume = 0.5;
hitSound.volume = 0.5;
gameOverSound.volume = 0.5;


let boxImg;
let boxWidth = 40;
let boxHeight = 80;
let boxX = boardWidth;
let boxY = boardHeight - boxHeight;

let boxesArray = [];
let boxSpeed = -3;


let velocityY = 0;
let gravity = 0.25;


console.log(player);


window.onload = function() {

    board = document.getElementById("board");

    board.height = boardHeight;
    board.width = boardWidth;

    context = board.getContext("2d");

    playerImg = new Image();
    playerImg.src = "mario1.png";

    boxImg = new Image();
    boxImg.src = "a2.2.png";


 
    document.addEventListener("keydown", movePlayer);


    startTime = Date.now();


    
    randomBoxTime();


 
    requestAnimationFrame(update);


    document.addEventListener("keydown", startMusic, {
        once: true
    });

};


function startMusic() {

    bgm.play().catch(function() {
        console.log("ไม่สามารถเปิดเพลงอัตโนมัติได้");
    });

}



function randomBoxTime() {

    if (gameOver) {
        return;
    }


    // สุ่มเวลาระหว่าง 0.5 - 2 วินาที
    let randomTime =
        Math.random() * 1500 + 500;


    setTimeout(function() {

        if (!gameOver) {

            creatBox();

            // สุ่มเวลาใหม่
            randomBoxTime();

        }

    }, randomTime);

}


function updateTime() {

    if (gameOver) {
        return;
    }


    time = (Date.now() - startTime) / 1000;


    // ครบ 60 วินาที
    if (time >= 60) {

        time = 60;

        endGame("TIME UP!");

    }

}



function loseLife() {

    lives--;


    // เสียงชน
    hitSound.currentTime = 0;
    hitSound.play().catch(function() {});


    // ถ้าชีวิตหมด
    if (lives <= 0) {

        endGame("GAME OVER!");

        return;

    }


    // รีเซ็ตผู้เล่น
    player.y = playerY;
    velocityY = 0;


    // ลบอุปสรรคทั้งหมด
    boxesArray = [];

}

function endGame(message) {

    if (gameOver) {
        return;
    }


    gameOver = true;


    // หยุดเพลง
    bgm.pause();


    // เล่นเสียง Game Over
    gameOverSound.currentTime = 0;

    gameOverSound.play().catch(function() {});


    // แสดงผล
    drawGameOver(message);

}



function drawGameOver(message) {

    context.save();


    // พื้นหลังโปร่งใส
    context.fillStyle = "rgba(134, 137, 167, 0.85)";

    context.fillRect(
        0,
        0,
        boardWidth,
        boardHeight
    );


    context.textAlign = "center";


    // Game Over
    context.font = "bold 42px Arial";
    context.fillStyle = "red";

    context.fillText(
        message,
        boardWidth / 2,
        boardHeight / 2 - 50
    );


    // Score
    context.font = "bold 22px Arial";
    context.fillStyle = "black";

    context.fillText(
        "Score : " + score,
        boardWidth / 2,
        boardHeight / 2
    );


    // Time
    context.fillText(
        "Time : " + time.toFixed(1) + " sec",
        boardWidth / 2,
        boardHeight / 2 + 35
    );


    // Lives
    context.fillText(
        "Lives : " + lives,
        boardWidth / 2,
        boardHeight / 2 + 70
    );


    context.restore();

}


function update() {

    requestAnimationFrame(update);


    // อัปเดตเวลา
    updateTime();


    if (gameOver) {
        return;
    }


   
    context.clearRect(
        0,
        0,
        board.width,
        board.height
    );


    velocityY += gravity;


    player.y = Math.min(
        player.y + velocityY,
        playerY
    );


    context.drawImage(
        playerImg,
        player.x,
        player.y,
        player.width,
        player.height
    );


   
    for (let i = boxesArray.length - 1; i >= 0; i--) {

        let box = boxesArray[i];


        // Move Box
        box.x += boxSpeed;


        // Draw Box
        context.drawImage(
            box.img,
            box.x,
            box.y,
            box.width,
            box.height
        );


    
        if (onCollision(player, box)) {

            loseLife();

            // ลบอุปสรรคที่ชน
            boxesArray.splice(i, 1);

            continue;

        }


        if (box.x + box.width < 0) {

            boxesArray.splice(i, 1);

            // เพิ่ม Score
            score++;

        }

    }


   
    boxSpeed =
        -3 - Math.floor(time / 5) * 0.5;


    
    context.font = "bold 20px Arial";

    context.textAlign = "left";

    context.fillStyle = "black";

    context.fillText(
        "Score : " + score,
        20,
        30
    );


   
    context.textAlign = "center";

    context.fillText(
        "Time : " + time.toFixed(1),
        boardWidth / 2,
        30
    );


    context.textAlign = "right";

    context.fillText(
        "Lives : " + lives,
        780,
        30
    );

}


function movePlayer(e) {

    if (gameOver) {
        return;
    }


    if (
        e.code == "Space" &&
        player.y == playerY
    ) {

        velocityY = -10;


        // เสียงกระโดด
        jumpSound.currentTime = 0;

        jumpSound.play().catch(function() {});

    }

}


function creatBox() {

    if (gameOver) {
        return;
    }


    let box = {

        img: boxImg,

        x: boxX,

        y: boxY,

        width: boxWidth,

        height: boxHeight

    };


    boxesArray.push(box);


    // เก็บอุปสรรคได้สูงสุด 10 อัน
    if (boxesArray.length > 10) {

        boxesArray.shift();

    }

}


function onCollision(obj1, obj2) {

    return obj1.x < (obj2.x + obj2.width) &&
           (obj1.x + obj1.width) > obj2.x &&
           obj1.y < (obj2.y + obj2.height) &&
           (obj1.y + obj1.height) > obj2.y;

}



function restartGame() {
    alert("เสียใจด้วยนะ ไว้โอกาสหน้า มาเล่นอีกนะครับ  เพราะ jater so cute");
    location.reload(); // เพิ่มบรรทัดนี้เพื่อรีโหลดหน้าเว็บเริ่มเกมใหม่
}
หห