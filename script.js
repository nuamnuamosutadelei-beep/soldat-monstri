const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const scoreEl = document.getElementById("score");
const livesEl = document.getElementById("lives");
const startBtn = document.getElementById("startBtn");
const restartBtn = document.getElementById("restartBtn");

const W = canvas.width;
const H = canvas.height;

// Soldat
const player = {x: W/2-20, y: H-60, width:40, height:40, speed:5};

// Gloanțe
let bullets = [];

// Monștri
let monsters = [];
const monsterTypes = [
  {width:40,height:40,color:"red",speed:2},
  {width:30,height:30,color:"green",speed:3},
  {width:50,height:50,color:"purple",speed:1.5}
];

// Power-ups
let powerUps = [];

// Scor & vieți
let score = 0;
let lives = 3;

// Control
const keys = {};
document.addEventListener("keydown", e=>keys[e.key]=true);
document.addEventListener("keyup", e=>keys[e.key]=false);

// START
let gameStarted = false;
startBtn.addEventListener("click", ()=>{
    gameStarted = true;
    startBtn.style.display = "none";
});

// REÎNCEPE
restartBtn.addEventListener("click", ()=>{
    score = 0;
    lives = 3;
    bullets = [];
    monsters = [];
    powerUps = [];
    player.x = W/2-20;
    gameStarted = true;
    restartBtn.style.display = "none";
});

// Trage glonț
function shoot(){
    bullets.push({x:player.x+player.width/2-5, y:player.y, width:10, height:20, color:"yellow"});
}

// Coliziune
function isColliding(a,b){
    return a.x < b.x+b.width && a.x+a.width>b.x &&
           a.y < b.y+b.height && a.y+a.height>b.y;
}

// Generare monștri
function spawnMonster(){
    const type = monsterTypes[Math.floor(Math.random()*monsterTypes.length)];
    const x = Math.random()*(W-type.width);
    monsters.push({x:x,y:-type.height,width:type.width,height:type.height,color:type.color,speed:type.speed});
}

// Generare power-up
function spawnPowerUp(){
    const x = Math.random()*(W-20);
    powerUps.push({x:x, y:-20, width:20, height:20, color:"cyan", type:"life", speed:2});
}

// Update joc
function update(){
    if(!gameStarted) return;

    // Mișcare soldat
    if(keys["ArrowLeft"] && player.x>0) player.x -= player.speed;
    if(keys["ArrowRight"] && player.x+player.width<W) player.x += player.speed;
    if(keys[" "] || keys["Spacebar"]){
        if(!keys.shootCooldown){ shoot(); keys.shootCooldown=10; }
    }
    if(keys.shootCooldown) keys.shootCooldown--;

    // Update gloanțe
    bullets.forEach((b,i)=>{
        b.y-=8;
        if(b.y<-b.height) bullets.splice(i,1);
    });

    // Update monștri
    monsters.forEach((m,i)=>{
        m.y += m.speed;
        if(m.y>H){
            monsters.splice(i,1);
            lives--;
            if(lives <= 0){
                gameStarted = false;
                restartBtn.style.display = "inline-block";
            }
        }
    });

    // Update power-ups
    powerUps.forEach((p,i)=>{
        p.y += p.speed;
        if(p.y>H) powerUps.splice(i,1);
        if(isColliding(player,p)){
            if(p.type==="life") lives++; 
            powerUps.splice(i,1);
        }
    });

    // Coliziune gloanțe-monștri
    bullets.forEach((b,bi)=>{
        monsters.forEach((m,mi)=>{
            if(isColliding(b,m)){
                bullets.splice(bi,1);
                monsters.splice(mi,1);
                score+=10;
            }
        });
    });

    scoreEl.textContent = score;
    livesEl.textContent = lives;
}

// Desenare
function draw(){
    ctx.clearRect(0,0,W,H);

    // Fundal stele
    for(let i=0;i<50;i++){
        ctx.fillStyle = "white";
        ctx.fillRect(Math.random()*W, Math.random()*H, 1,1);
    }

    // Soldat
    ctx.fillStyle = "blue";
    ctx.fillRect(player.x,player.y,player.width,player.height);

    // Gloanțe
    bullets.forEach(b=>{
        ctx.fillStyle=b.color;
        ctx.fillRect(b.x,b.y,b.width,b.height);
    });

    // Monștri
    monsters.forEach(m=>{
        ctx.fillStyle=m.color;
        ctx.fillRect(m.x,m.y,m.width,m.height);
    });

    // Power-ups
    powerUps.forEach(p=>{
        ctx.fillStyle=p.color;
        ctx.fillRect(p.x,p.y,p.width,p.height);
    });
}

// Loop joc
let frame=0;
function gameLoop(){
    frame++;
    if(gameStarted){
        if(frame%60===0) spawnMonster();
        if(frame%600===0) spawnPowerUp();
        update();
        draw();
    }
    requestAnimationFrame(gameLoop);
}

gameLoop();

