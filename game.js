
const W = 1280;
const H = 720;

const config = {
    type: Phaser.AUTO,
    width: W,
    height: H,
    backgroundColor: "#080914",
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH
    },
    scene: { preload, create }
};

new Phaser.Game(config);

const characters = [
    "SB2.png", "SB3.png", "SB4.png",
    "SB5.png", "SB6.png", "SB7.png",
    "SB8.png", "SB09.png", "SB10.png"
];

function preload() {
    this.load.image(
        "opening",
        "assets/characters/lobby/opening%20-%20background.png"
    );

    this.load.image(
        "arena",
        "assets/characters/lobby/Lobby%20%E2%80%93%20background.png"
    );

    characters.forEach((file, i) => {
        this.load.image(
            "hero" + i,
            "assets/characters/" + file
        );
    });
}

function create() {
    this.mode = "lobby";
    this.selected = 0;
    this.enemyHealth = 100;
    this.playerHealth = 100;
    this.busy = false;
    this.guarding = false;

    this.cameras.main.setBackgroundColor("#080914");

    this.showLobby();

    this.input.keyboard.on("keydown", (event) => {
        if (this.mode !== "fight") return;

        const key = event.key.toLowerCase();

        if (key === "j") this.attack("SHAOLIN STRIKE", 10);
        if (key === "k") this.attack("MUAY THAI KNEE", 15);
        if (key === "l") this.attack("KALARIPAYATTU", 20);
        if (key === " ") this.dodge();
        if (key === "shift") this.special();
        if (key === "g") this.guard();
    });

    this.input.keyboard.on("keyup", (event) => {
        if (event.key.toLowerCase() === "g") {
            this.guarding = false;
        }
    });
}

function background(scene, key) {
    if (!scene.textures.exists(key)) return;

    const bg = scene.add.image(W / 2, H / 2, key);
    const scale = Math.max(
        W / bg.width,
        H / bg.height
    );

    bg.setScale(scale);
    bg.setDepth(-10);
}

function showLobby() {
    const s = this;
    s.mode = "lobby";
    s.children.removeAll();

    background(s, "opening");

    s.add.rectangle(640, 360, 1280, 720, 0x050713, 0.42);

    s.add.text(640, 95, "SHINOBI LEGENDS", {
        fontSize: "58px",
        color: "#ffcc55",
        fontStyle: "bold",
        stroke: "#160b25",
        strokeThickness: 7
    }).setOrigin(0.5);

    s.add.text(640, 153, "BATTLE WORLD", {
        fontSize: "30px",
        color: "#ffffff",
        letterSpacing: 8
    }).setOrigin(0.5);

    s.add.text(640, 235, "CHOOSE YOUR WARRIOR", {
        fontSize: "25px",
        color: "#ffdf8a",
        fontStyle: "bold"
    }).setOrigin(0.5);

    const hero = s.add.image(640, 430, "hero" + s.selected);

    if (s.textures.exists("hero" + s.selected)) {
        hero.setScale(Math.min(300 / hero.width, 350 / hero.height));
    }

    s.heroPreview = hero;

    s.add.text(640, 635, "WARRIOR " + (s.selected + 1), {
        fontSize: "22px",
        color: "#ffffff"
    }).setOrigin(0.5);

    makeButton(s, 390, 430, "◀", () => {
        s.selected = (s.selected + 8) % 9;
        showLobby.call(s);
    });

    makeButton(s, 890, 430, "▶", () => {
        s.selected = (s.selected + 1) % 9;
        showLobby.call(s);
    });

    makeButton(s, 640, 680, "ENTER BATTLE", () => {
        s.startFight();
    }, 260);
}

function startFight() {
    const s = this;
    s.mode = "fight";
    s.children.removeAll();

    s.enemyHealth = 100;
    s.playerHealth = 100;
    s.busy = false;
    s.guarding = false;

    background(s, "arena");

    s.add.rectangle(640, 360, 1280, 720, 0x050713, 0.25);

    s.add.text(640, 35, "FIRST BATTLE  •  THE SHINOBI TRIAL", {
        fontSize: "27px",
        color: "#ffdb75",
        fontStyle: "bold"
    }).setOrigin(0.5);

    s.player = s.add.image(330, 485, "hero" + s.selected);
    s.enemy = s.add.image(950, 485, "hero8");

    [s.player, s.enemy].forEach((character) => {
        if (character.width && character.height) {
            character.setScale(
                Math.min(290 / character.width, 360 / character.height)
            );
        }
    });

    s.enemy.setFlipX(true);

    s.playerBar = s.add.graphics();
    s.enemyBar = s.add.graphics();

    s.add.text(80, 90, "SHINOBI", {
        fontSize: "22px", color: "#ffffff"
    });

    s.add.text(1000, 90, "RIVAL", {
        fontSize: "22px", color: "#ffffff"
    });

    s.updateBars();

    s.add.text(640, 570, "MARTIAL ARTS COMBAT", {
        fontSize: "22px",
        color: "#ffdb75"
    }).setOrigin(0.5);

    makeButton(s, 145, 650, "SHAOLIN", () => s.attack("SHAOLIN STRIKE", 10), 150);
    makeButton(s, 340, 650, "MUAY THAI", () => s.attack("MUAY THAI KNEE", 15), 165);
    makeButton(s, 535, 650, "KALARIPAYATTU", () => s.attack("KALARIPAYATTU", 20), 205);
    makeButton(s, 755, 650, "DODGE", () => s.dodge(), 135);
    makeButton(s, 925, 650, "GUARD", () => s.guard(), 135);
    makeButton(s, 1110, 650, "SPECIAL", () => s.special(), 150);

    s.message = s.add.text(640, 525, "FIGHT!", {
        fontSize: "32px",
        color: "#ffffff",
        fontStyle: "bold",
        stroke: "#000000",
        strokeThickness: 5
    }).setOrigin(0.5);

    s.enemyTimer = s.time.addEvent({
        delay: 2300,
        loop: true,
        callback: () => s.enemyAttack()
    });
}

function attack(name, damage) {
    const s = this;
    if (s.mode !== "fight" || s.busy || s.enemyHealth <= 0) return;

    s.busy = true;
    s.message.setText(name);

    s.tweens.add({
        targets: s.player,
        x: 650,
        duration: 180,
        yoyo: true,
        onComplete: () => {
            s.enemyHealth = Math.max(0, s.enemyHealth - damage);
            s.updateBars();
            s.hitEffect(s.enemy);

            s.busy = false;
            s.checkWinner();
        }
    });
}

function dodge() {
    const s = this;
    if (s.mode !== "fight" || s.busy) return;

    s.busy = true;
    s.message.setText("NINJUTSU • SHADOW DODGE");

    s.tweens.add({
        targets: s.player,
        x: 170,
        alpha: 0.35,
        duration: 250,
        yoyo: true,
        onComplete: () => {
            s.player.x = 330;
            s.player.alpha = 1;
            s.busy = false;
        }
    });
}

function guard() {
    const s = this;
    if (s.mode !== "fight") return;

    s.guarding = true;
    s.message.setText("DEFENSIVE STANCE • GUARD");

    s.time.delayedCall(1200, () => {
        s.guarding = false;
    });
}

function special() {
    const s = this;
    if (s.mode !== "fight" || s.busy || s.enemyHealth <= 0) return;

    s.busy = true;
    s.message.setText("SHINOBI ART • SECRET TECHNIQUE");

    s.cameras.main.shake(250, 0.012);

    s.tweens.add({
        targets: s.player,
        angle: -15,
        x: 700,
        duration: 300,
        yoyo: true,
        onComplete: () => {
            s.player.angle = 0;
            s.enemyHealth = Math.max(0, s.enemyHealth - 30);
            s.updateBars();
            s.hitEffect(s.enemy);
            s.busy = false;
            s.checkWinner();
        }
    });
}

function enemyAttack() {
    const s = this;
    if (s.mode !== "fight" || s.enemyHealth <= 0 || s.playerHealth <= 0) return;

    if (s.guarding) {
        s.message.setText("BLOCKED!");
        return;
    }

    if (s.busy) return;

    s.message.setText("RIVAL • COUNTER ATTACK");

    s.tweens.add({
        targets: s.enemy,
        x: 600,
        duration: 180,
        yoyo: true,
        onComplete: () => {
            s.playerHealth = Math.max(0, s.playerHealth - 8);
            s.updateBars();
            s.hitEffect(s.player);
            s.checkWinner();
        }
    });
}

function hitEffect(target) {
    const s = this;

    s.cameras.main.shake(100, 0.006);

    const flash = s.add.circle(
        target.x,
        target.y - 100,
        45,
        0xffd45c,
        0.85
    );

    s.tweens.add({
        targets: flash,
        scale: 2,
        alpha: 0,
        duration: 300,
        onComplete: () => flash.destroy()
    });
}

function updateBars() {
    const s = this;

    s.playerBar.clear();
    s.enemyBar.clear();

    s.playerBar.fillStyle(0x333333);
    s.playerBar.fillRect(80, 125, 360, 24);
    s.playerBar.fillStyle(0x20d878);
    s.playerBar.fillRect(80, 125, 360 * s.playerHealth / 100, 24);

    s.enemyBar.fillStyle(0x333333);
    s.enemyBar.fillRect(840, 125, 360, 24);
    s.enemyBar.fillStyle(0xe63e4d);
    s.enemyBar.fillRect(840, 125, 360 * s.enemyHealth / 100, 24);
}

function checkWinner() {
    const s = this;

    if (s.enemyHealth <= 0) {
        s.enemyTimer.remove();
        s.message.setText("VICTORY • RIVAL DEFEATED");

        s.time.delayedCall(1800, () => {
            s.showLobby();
        });
    }

    if (s.playerHealth <= 0) {
        s.enemyTimer.remove();
        s.message.setText("DEFEAT • TRY AGAIN");

        s.time.delayedCall(1800, () => {
            s.showLobby();
        });
    }
}

function makeButton(scene, x, y, label, callback, width = 180) {
    const button = scene.add.text(x, y, label, {
        fontSize: "21px",
        color: "#ffffff",
        backgroundColor: "#702b18",
        padding: { left: 15, right: 15, top: 12, bottom: 12 },
        fontStyle: "bold"
    }).setOrigin(0.5);

    button.setFixedSize(width, 48);
    button.setInteractive({ useHandCursor: true });

    button.on("pointerdown", callback);

    button.on("pointerover", () => {
        button.setStyle({ backgroundColor: "#b45a21" });
    });

    button.on("pointerout", () => {
        button.setStyle({ backgroundColor: "#702b18" });
    });

    return button;
}
