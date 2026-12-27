
const FILES = [
  "SB2.png", "SB3.png", "SB4.png",
  "SB5.png", "SB6.png", "SB7.png",
  "SB8.png", "SB09.png", "SB10.png"
];

const NAMES = [
  "EMBER WARDEN", "STORM WEAVER", "VEIL STALKER",
  "STONE COLOSSUS", "FROST MARA", "JADE SENTINEL",
  "IRON TUSK", "TIDE SAGE", "ABYSS EMPEROR"
];

const SAVE_KEY = "shinobi_legends_save_v1";

const DEFAULT_SAVE = {
  coins: 0,
  diamonds: 0,
  level: 1,
  selected: 0,
  unlocked: [0]
};

class ShinobiGame extends Phaser.Scene {
  constructor() {
    super("Shinobi");
  }

  preload() {
    this.load.image(
      "opening",
      "assets/characters/lobby/opening%20-%20background.png"
    );

    this.load.image(
      "lobby",
      "assets/characters/lobby/Lobby%20%E2%80%93%20background.png"
    );

    FILES.forEach((file, i) => {
      this.load.image("hero" + i, "assets/characters/" + file);
    });
  }

  create() {
    this.save = this.loadSave();
    this.root = this.add.container(0, 0);
    this.mode = "intro";
    this.introTimer = null;
    this.fullscreenAsked = false;

    this.input.on("pointerdown", () => {
      this.requestFullscreen();
    });

    this.scale.on("resize", () => {
      if (this.mode === "intro") this.showIntro();
      if (this.mode === "menu") this.showMenu();
      if (this.mode === "roster") this.showRoster();
      if (this.mode === "panel") {
        this.showPanel(this.panelTitle, this.panelLines);
      }
    });

    this.showIntro();
  }

  loadSave() {
    try {
      const data = JSON.parse(localStorage.getItem(SAVE_KEY));
      if (data && Array.isArray(data.unlocked)) {
        return { ...DEFAULT_SAVE, ...data };
      }
    } catch (e) {}

    return { ...DEFAULT_SAVE };
  }

  saveGame() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(this.save));
    } catch (e) {}
  }

  size() {
    return {
      w: this.scale.gameSize.width,
      h: this.scale.gameSize.height
    };
  }

  clear() {
    if (this.introTimer) {
      this.introTimer.remove();
      this.introTimer = null;
    }

    this.tweens.killAll();
    this.root.removeAll(true);
  }

  requestFullscreen() {
    if (this.fullscreenAsked) return;

    this.fullscreenAsked = true;

    try {
      const el = document.documentElement;

      if (!document.fullscreenElement && el.requestFullscreen) {
        el.requestFullscreen().then(() => {
          if (screen.orientation && screen.orientation.lock) {
            screen.orientation.lock("landscape").catch(() => {});
          }
        }).catch(() => {});
      }
    } catch (e) {}
  }

  addBackground(key) {
    const { w, h } = this.size();

    const bg = this.add.image(w / 2, h / 2, key);
    bg.setDisplaySize(w, h);
    this.root.add(bg);

    const shade = this.add.rectangle(
      w / 2, h / 2, w, h, 0x050713, 0.20
    );

    this.root.add(shade);
  }

  addText(x, y, value, size, color = "#ffffff") {
    const text = this.add.text(x, y, value, {
      fontFamily: "Arial",
      fontSize: size + "px",
      fontStyle: "bold",
      color: color,
      stroke: "#10101b",
      strokeThickness: 3,
      align: "center",
      wordWrap: { width: this.size().w * 0.8 }
    }).setOrigin(0.5);

    this.root.add(text);
    return text;
  }

  makeButton(x, y, label, callback, options = {}) {
    const width = options.width || 180;
    const height = options.height || 48;

    const fill = options.fill || 0x18253b;

    const bg = this.add.rectangle(
      x, y, width, height, fill, 0.95
    ).setStrokeStyle(2, 0xe6bd68);

    const text = this.add.text(x, y, label, {
      fontFamily: "Arial",
      fontSize: (options.fontSize || 17) + "px",
      fontStyle: "bold",
      color: "#fff4d5",
      align: "center",
      wordWrap: { width: width - 10 }
    }).setOrigin(0.5);

    this.root.add([bg, text]);

    bg.setInteractive({ useHandCursor: true });
    text.setInteractive();

    bg.on("pointerdown", callback);
    text.on("pointerdown", callback);

    bg.on("pointerover", () => {
      bg.setFillStyle(0x354663);
    });

    bg.on("pointerout", () => {
      bg.setFillStyle(fill);
    });
  }

  showIntro() {
    this.clear();
    this.mode = "intro";

    const { w, h } = this.size();

    this.addBackground("opening");

    this.addText(
      w / 2, h * 0.36,
      "SHINOBI LEGENDS",
      Math.min(54, w * 0.105),
      "#f6d27d"
    );

    this.addText(
      w / 2, h * 0.45,
      "ULTIMATE BATTLE WORLD",
      Math.min(25, w * 0.052)
    );

    this.addText(
      w / 2, h * 0.59,
      "A WARRIOR'S JOURNEY BEGINS",
      Math.min(17, w * 0.038),
      "#f4dfb0"
    );

    this.addText(
      w / 2, h * 0.91,
      "TAP TO ENTER",
      Math.min(15, w * 0.035)
    );

    this.introTimer = this.time.delayedCall(2800, () => {
      if (this.mode === "intro") {
        this.showMenu();
      }
    });
  }

  showHero(index, x, y, maxHeight) {
    const key = "hero" + index;

    if (!this.textures.exists(key)) return;

    const image = this.add.image(x, y, key);

    image.setScale(
      Math.min(
        this.size().w * 0.48 / image.width,
        maxHeight / image.height
      )
    );

    this.root.add(image);
  }

  showMenu() {
    this.clear();
    this.mode = "menu";

    this.addBackground("lobby");

    const { w, h } = this.size();
    const s = Math.min(w, h);

    // PLAYER PROFILE
    this.makeButton(
      w * 0.16, h * 0.075,
      "PROFILE • LV " + this.save.level,
      () => this.showPanel(
        "PLAYER PROFILE",
        ["SHINOBI WARRIOR", "LEVEL " + this.save.level]
      ),
      { width: w * 0.29, height: 46, fontSize: Math.max(11, s * 0.032) }
    );

    // GOLD COINS
    this.makeButton(
      w * 0.59, h * 0.075,
      "GOLD " + this.save.coins + "  +",
      () => this.showPanel(
        "GOLD COINS",
        ["YOUR GOLD: " + this.save.coins]
      ),
      { width: w * 0.22, height: 46, fontSize: Math.max(11, s * 0.032) }
    );

    // DIAMONDS
    this.makeButton(
      w * 0.83, h * 0.075,
      "DIAMONDS " + this.save.diamonds + "  +",
      () => this.showPanel(
        "DIAMONDS",
        ["YOUR DIAMONDS: " + this.save.diamonds]
      ),
      { width: w * 0.22, height: 46, fontSize: Math.max(10, s * 0.027) }
    );

    // MAIN CHARACTER
    this.showHero(
      this.save.selected,
      w * 0.5,
      h * 0.53,
      h * 0.43
    );

    this.addText(
      w * 0.5,
      h * 0.765,
      NAMES[this.save.selected],
      Math.max(15, s * 0.045),
      "#f7d995"
    );

    // LEFT BUTTONS
    this.makeButton(
      w * 0.15, h * 0.31,
      "CHARACTERS",
      () => this.showRoster(),
      { width: w * 0.27, height: 48, fontSize: Math.max(11, s * 0.032) }
    );

    this.makeButton(
      w * 0.15, h * 0.41,
      "STORE",
      () => this.showPanel("STORE", ["CHARACTER STORE"]),
      { width: w * 0.27, height: 48, fontSize: Math.max(11, s * 0.032) }
    );

    // RIGHT BUTTONS
    this.makeButton(
      w * 0.85, h * 0.25,
      "DAILY REWARD",
      () => this.showPanel("DAILY REWARD", ["DAILY REWARDS"]),
      { width: w * 0.27, height: 44, fontSize: Math.max(10, s * 0.027) }
    );

    this.makeButton(
      w * 0.85, h * 0.34,
      "MISSIONS",
      () => this.showPanel("MISSIONS", ["MISSIONS"]),
      { width: w * 0.27, height: 44, fontSize: Math.max(10, s * 0.027) }
    );

    this.makeButton(
      w * 0.85, h * 0.43,
      "ACHIEVEMENTS",
      () => this.showPanel("ACHIEVEMENTS", ["ACHIEVEMENTS"]),
      { width: w * 0.27, height: 44, fontSize: Math.max(10, s * 0.027) }
    );

    this.makeButton(
      w * 0.85, h * 0.52,
      "SETTINGS",
      () => this.showPanel(
        "SETTINGS",
        ["MUSIC SETTINGS", "SOUND SETTINGS", "DISPLAY SETTINGS"]
      ),
      { width: w * 0.27, height: 44, fontSize: Math.max(10, s * 0.027) }
    );

    // BOTTOM BUTTONS
    this.makeButton(
      w * 0.22, h * 0.91,
      "LEVELS",
      () => this.showPanel(
        "LEVEL SELECT",
        ["CURRENT LEVEL: " + this.save.level, "30 LEVELS PLANNED"]
      ),
      { width: w * 0.28, height: 48, fontSize: Math.max(13, s * 0.034) }
    );

    this.makeButton(
      w * 0.75, h * 0.91,
      "START",
      () => this.showPanel(
        "CAMPAIGN",
        ["OPENING AND MAIN LOBBY READY", "FIGHTING SYSTEM WILL BE ADDED LATER"]
      ),
      {
        width: w * 0.34,
        height: 54,
        fontSize: Math.max(15, s * 0.042),
        fill: 0x63421d
      }
    );
  }

  showRoster() {
    this.clear();
    this.mode = "roster";

    this.addBackground("lobby");

    const { w, h } = this.size();
    const i = this.save.selected;
    const s = Math.min(w, h);

    this.addText(
      w / 2, h * 0.1,
      "CHARACTER SELECT",
      Math.min(36, s * 0.075),
      "#f6d27d"
    );

    this.showHero(i, w / 2, h * 0.52, h * 0.56);

    this.addText(
      w / 2, h * 0.82,
      NAMES[i],
      Math.max(16, s * 0.045),
      "#f6d27d"
    );

    this.makeButton(
      w * 0.18, h * 0.52,
      "◀",
      () => {
        this.save.selected = (i + FILES.length - 1) % FILES.length;
        this.showRoster();
      },
      { width: w * 0.16 }
    );

    this.makeButton(
      w * 0.82, h * 0.52,
      "▶",
      () => {
        this.save.selected = (i + 1) % FILES.length;
        this.showRoster();
      },
      { width: w * 0.16 }
    );

    this.addText(
      w / 2, h * 0.88,
      this.save.unlocked.includes(i) ? "UNLOCKED" : "LOCKED",
      Math.max(13, s * 0.03)
    );

    this.makeButton(
      w * 0.5, h * 0.95,
      "BACK TO LOBBY",
      () => this.showMenu(),
      { width: w * 0.48 }
    );
  }

  showPanel(title, lines) {
    this.clear();
    this.mode = "panel";
    this.panelTitle = title;
    this.panelLines = lines;

    this.addBackground("lobby");

    const { w, h } = this.size();
    const s = Math.min(w, h);

    const panel = this.add.rectangle(
      w / 2, h / 2,
      w * 0.84, h * 0.58,
      0x101a2b, 0.94
    ).setStrokeStyle(3, 0xe6bd68);

    this.root.add(panel);

    this.addText(
      w / 2, h * 0.34,
      title,
      Math.min(31, s * 0.065),
      "#f6d27d"
    );

    lines.forEach((line, i) => {
      this.addText(
        w / 2,
        h * (0.44 + i * 0.075),
        line,
        Math.max(13, s * 0.031)
      );
    });

    this.makeButton(
      w / 2, h * 0.68,
      "BACK TO LOBBY",
      () => this.showMenu(),
      { width: w * 0.48 }
    );
  }
}

const config = {
  type: Phaser.AUTO,
  parent: document.body,
  backgroundColor: "#080914",

  scale: {
    mode: Phaser.Scale.RESIZE,
    width: window.innerWidth,
    height: window.innerHeight,
    autoCenter: Phaser.Scale.CENTER_BOTH
  },

  render: {
    antialias: true,
    pixelArt: false,
    roundPixels: true
  },

  scene: [ShinobiGame]
};

new Phaser.Game(config);
